import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { BookingStatus, BusinessStatus, ListingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { currentSubscriptionWhere } from '../subscriptions/subscription.rules';
import { CreateBookingDto } from './bookings.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto, idempotencyKey: string) {
    await this.expirePending();
    try {
      return await this.prisma.$transaction(async (tx) => {
        const existing = await tx.booking.findUnique({
          where: { idempotencyKey },
          include: { items: true },
        });
        if (existing) {
          const sameRequest = existing.userId === userId && existing.items.length === 1 &&
            existing.items[0].listingId === dto.listingId && existing.items[0].quantity === dto.quantity;
          if (!sameRequest) throw new ConflictException('This idempotency key has already been used for a different request');
          return existing;
        }

        const listing = await tx.listing.findFirst({
          where: { id: dto.listingId, status: ListingStatus.PUBLISHED, business: { status: BusinessStatus.VERIFIED, subscriptions: { some: currentSubscriptionWhere() } } },
          select: { id: true, currency: true, priceMinor: true, title: true },
        });
        if (!listing) throw new NotFoundException('Published listing not found');
        const reserved = await tx.listingInventory.updateMany({
          where: { listingId: listing.id, availableUnits: { gte: dto.quantity } },
          data: { availableUnits: { decrement: dto.quantity } },
        });
        if (reserved.count !== 1) throw new ConflictException('The requested quantity is not currently available');
        const subtotal = listing.priceMinor * BigInt(dto.quantity);
        return tx.booking.create({
          data: {
            reference: `FL-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`,
            userId, idempotencyKey, currency: listing.currency, subtotalMinor: subtotal, totalMinor: subtotal,
            expiresAt: new Date(Date.now() + 15 * 60 * 1000),
            items: { create: { listingId: listing.id, quantity: dto.quantity, unitPriceMinor: listing.priceMinor, lineTotalMinor: subtotal } },
          },
          include: { items: true },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ConflictException || error instanceof NotFoundException) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2034' || error.code === 'P2002')) {
        throw new ConflictException('The request was already processed or inventory changed. Retry with the same idempotency key.');
      }
      throw error;
    }
  }

  async cancel(userId: string, bookingId: string) {
    return this.prisma.$transaction(async tx => {
      const booking = await tx.booking.findFirst({ where: { id: bookingId, userId }, include: { items: { select: { listingId: true, quantity: true } } } });
      if (!booking) throw new NotFoundException('Booking not found');
      if (booking.status !== BookingStatus.PENDING_PAYMENT) throw new ConflictException('Only unpaid pending reservations can be cancelled');
      const changed = await tx.booking.updateMany({ where: { id: bookingId, userId, status: BookingStatus.PENDING_PAYMENT }, data: { status: BookingStatus.CANCELLED } });
      if (changed.count !== 1) throw new ConflictException('Booking status changed. Refresh and try again.');
      for (const item of booking.items) await tx.listingInventory.update({ where: { listingId: item.listingId }, data: { availableUnits: { increment: item.quantity } } });
      await tx.auditLog.create({ data: { actorId: userId, action: 'BOOKING_CANCELLED', entityType: 'Booking', entityId: bookingId, metadata: { reference: booking.reference } } });
      return { id: booking.id, reference: booking.reference, status: BookingStatus.CANCELLED };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async listMine(userId: string) {
    await this.expirePending();
    const bookings = await this.prisma.booking.findMany({
      where: { userId }, orderBy: { createdAt: 'desc' }, take: 100,
      include: { items: { include: { listing: { select: { title: true, business: { select: { displayName: true, city: { select: { name: true } } } }, category: { select: { name: true } } } } } } },
    });
    return bookings.map((booking) => ({ ...booking, subtotalMinor: booking.subtotalMinor.toString(), totalMinor: booking.totalMinor.toString(), items: booking.items.map((item) => ({ ...item, unitPriceMinor: item.unitPriceMinor.toString(), lineTotalMinor: item.lineTotalMinor.toString() })) }));
  }

  async expirePending(now = new Date()) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const expired = await tx.booking.findMany({
          where: { status: BookingStatus.PENDING_PAYMENT, expiresAt: { lte: now } },
          include: { items: { select: { listingId: true, quantity: true } } },
          orderBy: { expiresAt: 'asc' },
          take: 500,
        });
        let released = 0;
        for (const booking of expired) {
          const changed = await tx.booking.updateMany({
            where: { id: booking.id, status: BookingStatus.PENDING_PAYMENT, expiresAt: { lte: now } },
            data: { status: BookingStatus.EXPIRED },
          });
          if (changed.count !== 1) continue;
          for (const item of booking.items) {
            await tx.listingInventory.update({
              where: { listingId: item.listingId },
              data: { availableUnits: { increment: item.quantity } },
            });
          }
          released += 1;
        }
        return { expiredBookings: released };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Expiry processing conflicted with another inventory update. Retry safely.');
      }
      throw error;
    }
  }
}
