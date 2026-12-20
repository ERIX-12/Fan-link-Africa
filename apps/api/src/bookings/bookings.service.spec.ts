import { ConflictException, NotFoundException } from '@nestjs/common';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  const tx = {
    listing: { findFirst: jest.fn() },
    listingInventory: { updateMany: jest.fn(), update: jest.fn() },
    booking: { findUnique: jest.fn(), findFirst: jest.fn(), create: jest.fn(), findMany: jest.fn(), updateMany: jest.fn() },
    auditLog: { create: jest.fn() },
  };
  const prisma = { $transaction: jest.fn((fn: (client: typeof tx) => unknown) => fn(tx)) };
  let service: BookingsService;
  const request = { listingId: 'listing-id', quantity: 1 };
  beforeEach(() => { jest.clearAllMocks(); service = new BookingsService(prisma as never); tx.booking.findUnique.mockResolvedValue(null); tx.booking.findMany.mockResolvedValue([]); });
  it('rejects an unavailable listing', async () => {
    tx.listing.findFirst.mockResolvedValue(null);
    await expect(service.create('user-id', request, 'retry-key-123')).rejects.toBeInstanceOf(NotFoundException);
  });
  it('rejects when inventory cannot be reserved', async () => {
    tx.listing.findFirst.mockResolvedValue({ id: 'listing-id', currency: 'UGX', priceMinor: 25000n });
    tx.listingInventory.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.create('user-id', { ...request, quantity: 2 }, 'retry-key-123')).rejects.toBeInstanceOf(ConflictException);
  });
  it('returns the original booking for a repeated identical request', async () => {
    const original = { id: 'booking-id', userId: 'user-id', items: [{ listingId: 'listing-id', quantity: 1 }] };
    tx.booking.findUnique.mockResolvedValue(original);
    await expect(service.create('user-id', request, 'retry-key-123')).resolves.toBe(original);
    expect(tx.listingInventory.updateMany).not.toHaveBeenCalled();
  });
  it('rejects reuse of an idempotency key for another request', async () => {
    tx.booking.findUnique.mockResolvedValue({ id: 'booking-id', userId: 'user-id', items: [{ listingId: 'other-listing', quantity: 1 }] });
    await expect(service.create('user-id', request, 'retry-key-123')).rejects.toBeInstanceOf(ConflictException);
  });
  it('cancels an owned pending booking and releases reserved inventory', async () => {
    tx.booking.findFirst.mockResolvedValue({ id: 'booking-id', reference: 'FL-REFERENCE', status: 'PENDING_PAYMENT', items: [{ listingId: 'listing-id', quantity: 2 }] });
    tx.booking.updateMany.mockResolvedValue({ count: 1 });
    tx.listingInventory.update.mockResolvedValue({});
    await expect(service.cancel('user-id', 'booking-id')).resolves.toEqual({ id: 'booking-id', reference: 'FL-REFERENCE', status: 'CANCELLED' });
    expect(tx.listingInventory.update).toHaveBeenCalledWith({ where: { listingId: 'listing-id' }, data: { availableUnits: { increment: 2 } } });
    expect(tx.auditLog.create).toHaveBeenCalled();
  });

  it('rejects cancellation after a booking has left the pending state', async () => {
    tx.booking.findFirst.mockResolvedValue({ id: 'booking-id', reference: 'FL-REFERENCE', status: 'CONFIRMED', items: [] });
    await expect(service.cancel('user-id', 'booking-id')).rejects.toBeInstanceOf(ConflictException);
  });

  it('expires pending holds and restores their inventory', async () => {
    tx.booking.findMany.mockResolvedValue([{ id: 'expired-id', items: [{ listingId: 'listing-id', quantity: 2 }] }]);
    tx.booking.updateMany.mockResolvedValue({ count: 1 });
    tx.listingInventory.update.mockResolvedValue({});
    await expect(service.expirePending(new Date('2026-12-20T10:00:00Z'))).resolves.toEqual({ expiredBookings: 1 });
    expect(tx.listingInventory.update).toHaveBeenCalledWith({ where: { listingId: 'listing-id' }, data: { availableUnits: { increment: 2 } } });
  });
  it('does not release inventory when the booking has already transitioned', async () => {
    tx.booking.findMany.mockResolvedValue([{ id: 'changed-id', items: [{ listingId: 'listing-id', quantity: 2 }] }]);
    tx.booking.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.expirePending()).resolves.toEqual({ expiredBookings: 0 });
    expect(tx.listingInventory.update).not.toHaveBeenCalled();
  });
});
