import { currentSubscriptionWhere } from '../subscriptions/subscription.rules';
import { Injectable, NotFoundException } from '@nestjs/common';
import { BusinessStatus, ListingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class FavoritesService {
 constructor(private readonly prisma: PrismaService) {}
 list(userId: string) { return this.prisma.favorite.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, include: { listing: { select: { id: true, title: true, description: true, currency: true, priceMinor: true, category: { select: { name: true, slug: true } }, business: { select: { displayName: true, city: { select: { name: true } } } }, inventory: { select: { availableUnits: true } } } } } }).then(rows => rows.map(row => ({ ...row, listing: { ...row.listing, priceMinor: row.listing.priceMinor.toString() } }))); }
 async add(userId: string, listingId: string) { const listing = await this.prisma.listing.findFirst({ where: { id: listingId, status: ListingStatus.PUBLISHED, business: { status: BusinessStatus.VERIFIED, subscriptions: { some: currentSubscriptionWhere() } } }, select: { id: true } }); if (!listing) throw new NotFoundException('Published listing not found'); return this.prisma.favorite.upsert({ where: { userId_listingId: { userId, listingId } }, create: { userId, listingId }, update: {}, select: { userId: true, listingId: true, createdAt: true } }); }
 async remove(userId: string, listingId: string) { await this.prisma.favorite.deleteMany({ where: { userId, listingId } }); return { success: true }; }
}
