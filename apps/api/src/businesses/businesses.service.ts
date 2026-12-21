import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountStatus, BusinessStatus, ListingStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBusinessDto, CreateListingDto } from './businesses.dto';

@Injectable()
export class BusinessesService {
  constructor(private readonly prisma: PrismaService) {}

  async createPublicApplication(dto: CreateBusinessDto) {
    return this.prisma.$transaction(async (tx) => {
      const plan = await tx.subscriptionPlan.findFirst({ where: { code: dto.planCode, isActive: true }, select: { id: true, code: true, name: true, priceMinor: true, currency: true } });
      if (!plan) throw new NotFoundException('Selected subscription plan is unavailable');
      const city = await tx.city.findUnique({ where: { id: dto.cityId }, select: { id: true } });
      if (!city) throw new NotFoundException('Selected city was not found');
      const duplicate = await tx.business.findFirst({ where: { legalName: { equals: dto.legalName.trim(), mode: 'insensitive' }, cityId: dto.cityId }, select: { id: true } });
      if (duplicate) throw new ConflictException('A business with this legal name is already registered or awaiting review in this city');
      const business = await tx.business.create({
        data: { legalName: dto.legalName.trim(), displayName: dto.displayName.trim(), cityId: dto.cityId, email: dto.email?.trim().toLowerCase(), phone: dto.phone?.trim(), status: BusinessStatus.PENDING_VERIFICATION },
        select: { id: true, legalName: true, displayName: true, status: true, email: true, phone: true, city: { select: { id: true, name: true, district: { select: { name: true } }, country: { select: { name: true, iso2: true } } } }, createdAt: true },
      });
      await tx.businessSubscription.create({ data: { businessId: business.id, planId: plan.id, status: 'PENDING_REVIEW' } });
      await tx.auditLog.create({ data: { action: 'PUBLIC_BUSINESS_APPLICATION_SUBMITTED', entityType: 'Business', entityId: business.id, metadata: { status: business.status, contactEmail: business.email, planCode: plan.code, source: 'public_application_form' } } });
      return { ...business, subscription: { planCode: plan.code, planName: plan.name, priceMinor: plan.priceMinor?.toString() ?? null, currency: plan.currency, status: 'PENDING_REVIEW' }, message: 'Application submitted for administrator review. FANLINK AFRICA will contact you using the details provided.' };
    });
  }

  async create(userId: string, dto: CreateBusinessDto) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: userId }, select: { id: true, status: true, role: true } });
      if (!user || user.status !== AccountStatus.ACTIVE) throw new ForbiddenException('An active account is required to register a business');
      const plan = await tx.subscriptionPlan.findFirst({ where: { code: dto.planCode, isActive: true }, select: { id: true, code: true, name: true, priceMinor: true, currency: true } });
      if (!plan) throw new NotFoundException('Selected subscription plan is unavailable');
      const city = await tx.city.findUnique({ where: { id: dto.cityId }, select: { id: true } });
      if (!city) throw new NotFoundException('Selected city was not found');
      const duplicate = await tx.business.findFirst({ where: { legalName: { equals: dto.legalName.trim(), mode: 'insensitive' }, cityId: dto.cityId }, select: { id: true } });
      if (duplicate) throw new ConflictException('A business with this legal name is already registered in this city');
      const business = await tx.business.create({ data: { legalName: dto.legalName.trim(), displayName: dto.displayName.trim(), cityId: dto.cityId, email: dto.email?.trim().toLowerCase(), phone: dto.phone?.trim(), status: BusinessStatus.PENDING_VERIFICATION, members: { create: { userId, role: 'OWNER' } } }, select: { id: true, legalName: true, displayName: true, status: true, email: true, phone: true, city: { select: { id: true, name: true, district: { select: { name: true } }, country: { select: { name: true, iso2: true } } } }, createdAt: true } });
      await tx.businessSubscription.create({ data: { businessId: business.id, planId: plan.id, status: 'PENDING_REVIEW' } });
      // A supporter who applies to become a business owner moves into the
      // business onboarding queue. Admin activation is required before the
      // account can sign in again; business verification remains a separate gate.
      if (user.role === UserRole.SUPPORTER) {
        await tx.user.update({
          where: { id: userId },
          data: { role: UserRole.BUSINESS_OWNER, status: AccountStatus.PENDING },
        });
      }
      await tx.auditLog.create({ data: { actorId: userId, action: 'BUSINESS_SUBMITTED_FOR_VERIFICATION', entityType: 'Business', entityId: business.id, metadata: { status: business.status } } });
      return { ...business, subscription: { planCode: plan.code, planName: plan.name, priceMinor: plan.priceMinor?.toString() ?? null, currency: plan.currency, status: 'PENDING_REVIEW' } };
    });
  }

  listMine(userId: string) {
    return this.prisma.business.findMany({ where: { members: { some: { userId } } }, orderBy: { createdAt: 'desc' }, select: { id: true, legalName: true, displayName: true, status: true, email: true, phone: true, city: { select: { name: true, district: { select: { name: true } }, country: { select: { name: true } } } }, createdAt: true, _count: { select: { listings: true } } } });
  }

  async getMine(userId: string, businessId: string) {
    const business = await this.prisma.business.findFirst({ where: { id: businessId, members: { some: { userId } } }, select: { id: true, legalName: true, displayName: true, status: true, email: true, phone: true, city: { select: { id: true, name: true, country: { select: { name: true } } } }, createdAt: true, updatedAt: true, listings: { orderBy: { createdAt: 'desc' }, select: { id: true, title: true, description: true, status: true, currency: true, priceMinor: true, inventory: { select: { availableUnits: true } } } } } });
    if (!business) throw new NotFoundException('Business not found');
    return { ...business, listings: business.listings.map((item) => ({ ...item, priceMinor: item.priceMinor.toString() })) };
  }

  async submitListing(userId: string, businessId: string, listingId: string) {
    return this.prisma.$transaction(async tx => {
      const listing = await tx.listing.findFirst({ where: { id: listingId, businessId, business: { status: BusinessStatus.VERIFIED, subscriptions: { some: { status: 'ACTIVE', startsAt: { lte: new Date() }, endsAt: { gt: new Date() } } }, members: { some: { userId, role: 'OWNER' } } } }, select: { id: true, status: true } });
      if (!listing) throw new NotFoundException('Listing not found');
      if (listing.status !== ListingStatus.DRAFT && listing.status !== ListingStatus.PAUSED) throw new ConflictException('Only draft or paused listings can be submitted for review');
      const updated = await tx.listing.update({ where: { id: listingId }, data: { status: ListingStatus.PENDING_REVIEW }, select: { id: true, title: true, status: true, updatedAt: true } });
      await tx.auditLog.create({ data: { actorId: userId, action: 'LISTING_SUBMITTED_FOR_REVIEW', entityType: 'Listing', entityId: listingId, metadata: { businessId } } });
      return updated;
    });
  }

  async listBookings(userId: string, businessId: string) {
    const membership = await this.prisma.businessMember.findFirst({ where: { businessId, userId }, select: { businessId: true } });
    if (!membership) throw new NotFoundException('Business not found');
    const rows = await this.prisma.booking.findMany({ where: { items: { some: { listing: { businessId } } } }, orderBy: { createdAt: 'desc' }, take: 200,
      include: { user: { select: { email: true, profile: { select: { fullName: true } } } }, items: { where: { listing: { businessId } }, include: { listing: { select: { title: true } } } } },
    });
    return rows.map(row => ({ ...row, subtotalMinor: row.subtotalMinor.toString(), totalMinor: row.totalMinor.toString(), items: row.items.map(item => ({ ...item, unitPriceMinor: item.unitPriceMinor.toString(), lineTotalMinor: item.lineTotalMinor.toString() })) }));
  }

  async createListing(userId: string, businessId: string, dto: CreateListingDto) {
    return this.prisma.$transaction(async (tx) => {
      const business = await tx.business.findFirst({ where: { id: businessId, members: { some: { userId, role: 'OWNER' } } }, select: { id: true, status: true } });
      if (!business) throw new NotFoundException('Business not found');
      if (business.status !== BusinessStatus.VERIFIED) throw new ForbiddenException('Business verification is required before creating listings');
      const activeSubscription = await tx.businessSubscription.findFirst({ where: { businessId, status: 'ACTIVE', startsAt: { lte: new Date() }, endsAt: { gt: new Date() } }, select: { id: true } });
      if (!activeSubscription) throw new ForbiddenException('An active business subscription is required before creating listings');
      const category = await tx.category.findUnique({ where: { id: dto.categoryId }, select: { id: true } });
      if (!category) throw new NotFoundException('Category not found');
      const listing = await tx.listing.create({ data: { businessId, categoryId: dto.categoryId, title: dto.title.trim(), description: dto.description?.trim(), currency: dto.currency.toUpperCase(), priceMinor: BigInt(dto.priceMinor), status: ListingStatus.DRAFT, inventory: { create: { availableUnits: dto.availableUnits } } }, select: { id: true, title: true, description: true, status: true, currency: true, priceMinor: true, inventory: { select: { availableUnits: true } } } });
      await tx.auditLog.create({ data: { actorId: userId, action: 'LISTING_CREATED', entityType: 'Listing', entityId: listing.id, metadata: { businessId, status: listing.status } } });
      return { ...listing, priceMinor: listing.priceMinor.toString() };
    });
  }

  async updateInventory(userId: string, businessId: string, listingId: string, availableUnits: number) {
    return this.prisma.$transaction(async (tx) => {
      const listing = await tx.listing.findFirst({ where: { id: listingId, businessId, business: { members: { some: { userId, role: 'OWNER' } } } }, select: { id: true, business: { select: { status: true } } } });
      if (!listing) throw new NotFoundException('Listing not found');
      if (listing.business.status !== BusinessStatus.VERIFIED) throw new ForbiddenException('Only verified businesses can manage inventory');
      const activeSubscription = await this.prisma.businessSubscription.findFirst({ where: { businessId, status: 'ACTIVE', startsAt: { lte: new Date() }, endsAt: { gt: new Date() } }, select: { id: true } });
      if (!activeSubscription) throw new ForbiddenException('An active business subscription is required to manage inventory');
      const inventory = await tx.listingInventory.upsert({ where: { listingId }, create: { listingId, availableUnits }, update: { availableUnits }, select: { listingId: true, availableUnits: true, updatedAt: true } });
      await tx.auditLog.create({ data: { actorId: userId, action: 'LISTING_INVENTORY_UPDATED', entityType: 'Listing', entityId: listingId, metadata: { availableUnits } } });
      return inventory;
    });
  }
}
