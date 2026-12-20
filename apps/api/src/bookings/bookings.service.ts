import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { BusinessStatus, ListingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './bookings.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const listing = await tx.listing.findFirst({
          where: { id: dto.listingId, status: ListingStatus.PUBLISHED, business: { status: BusinessStatus.VERIFIED } },
          select: { id: true, currency: true, priceMinor: true, title: true },
        });
        if (!listing) throw new NotFoundException('Published listing not found');
        const reserved = await tx.listingInventory.updateMany({
          where: { listingId: listing.id, availableUnits: { gte: dto.quantity } },
          data: { availableUnits: { decrement: dto.quantity } },
        });
        if (reserved.count !== 1) throw new ConflictException('The requested quantity is not currently available');
        const subtotal = listing.priceMinor * BigInt(dto.quantity);
        const booking = await tx.booking.create({
          data: {
            reference: `FL-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`,
            userId, currency: listing.currency, subtotalMinor: subtotal, totalMinor: subtotal,
            expiresAt: new Date(Date.now() + 15 * 60 * 1000),
            items: { create: { listingId: listing.id, quantity: dto.quantity, unitPriceMinor: listing.priceMinor, lineTotalMinor: subtotal } },
          },
          include: { items: true },
        });
        return booking;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ConflictException || error instanceof NotFoundException) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Inventory changed while reserving. Please retry.');
      }
      throw error;
    }
  }
}
