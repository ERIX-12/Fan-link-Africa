import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ListingStatus, BusinessStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ListingsQueryDto } from './dto/listings-query.dto';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}


  getDestinations(section?: string) {
    const allowed = ['stay','move','eat','experience','shop'];
    if (section && !allowed.includes(section)) throw new NotFoundException('Destination section not found');
    return this.prisma.destinationEntry.findMany({
      where: { status: 'APPROVED', ...(section ? { section } : {}) },
      orderBy: [{ section: 'asc' }, { name: 'asc' }],
      select: { id:true, section:true, name:true, city:true, detail:true, href:true, action:true, kind:true },
    });
  }

  getCategories() {
    return this.prisma.category.findMany({ select: { id: true, slug: true, name: true }, orderBy: { name: 'asc' } });
  }

  getCities(q?: string, country?: string) {
    return this.prisma.city.findMany({
      where: {
        ...(q?.trim() ? { name: { contains: q.trim(), mode: 'insensitive' } } : {}),
        ...(country?.trim() ? { country: { iso2: country.trim().toUpperCase() } } : {}),
      },
      select: { id: true, name: true, timezone: true, district: { select: { name: true, region: true } }, country: { select: { iso2: true, name: true, defaultCurrency: true } } },
      orderBy: [{ country: { name: 'asc' } }, { name: 'asc' }],
      take: 100,
    });
  }

  async getListing(id: string) {
    const listing = await this.prisma.listing.findFirst({
      where: { id, status: ListingStatus.PUBLISHED, business: { status: BusinessStatus.VERIFIED, subscriptions: { some: { status: 'ACTIVE', startsAt: { lte: new Date() }, endsAt: { gt: new Date() } } } } },
      select: { id: true, title: true, description: true, currency: true, priceMinor: true, category: { select: { slug: true, name: true } }, business: { select: { displayName: true, email: true, phone: true, city: { select: { name: true, timezone: true, district: { select: { name: true } }, country: { select: { iso2: true, name: true } } } } } }, inventory: { select: { availableUnits: true } } },
    });
    if (!listing) throw new NotFoundException('Published listing not found');
    return { ...listing, priceMinor: listing.priceMinor.toString() };
  }

  async getListings(query: ListingsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Prisma.ListingWhereInput = {
      status: ListingStatus.PUBLISHED,
      business: { status: BusinessStatus.VERIFIED, subscriptions: { some: { status: 'ACTIVE', startsAt: { lte: new Date() }, endsAt: { gt: new Date() } } }, ...(query.city || query.district ? { city: { ...(query.city ? { name: { equals: query.city, mode: 'insensitive' } } : {}), ...(query.district ? { district: { name: { equals: query.district, mode: 'insensitive' } } } : {}) } } : {}) },
      ...(query.category ? { category: { slug: query.category } } : {}),
      ...(query.q ? { OR: [{ title: { contains: query.q, mode: 'insensitive' } }, { description: { contains: query.q, mode: 'insensitive' } }] } : {}),
    };
    const [total, items] = await this.prisma.$transaction([
      this.prisma.listing.count({ where }),
      this.prisma.listing.findMany({
        where,
        select: { id: true, title: true, description: true, currency: true, priceMinor: true, category: { select: { slug: true, name: true } }, business: { select: { displayName: true, city: { select: { name: true, timezone: true, district: { select: { name: true } }, country: { select: { iso2: true, name: true } } } } } } },
        orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit,
      }),
    ]);
    return { page, limit, total, items: items.map((item) => ({ ...item, priceMinor: item.priceMinor.toString() })) };
  }
}
