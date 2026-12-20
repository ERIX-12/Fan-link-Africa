import { ConflictException, NotFoundException } from '@nestjs/common';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  const tx = {
    listing: { findFirst: jest.fn() },
    listingInventory: { updateMany: jest.fn() },
    booking: { create: jest.fn() },
  };
  const prisma = { $transaction: jest.fn((fn: (client: typeof tx) => unknown) => fn(tx)) };
  let service: BookingsService;
  beforeEach(() => { jest.clearAllMocks(); service = new BookingsService(prisma as never); });
  it('rejects an unavailable listing', async () => {
    tx.listing.findFirst.mockResolvedValue(null);
    await expect(service.create('user-id', { listingId: 'listing-id', quantity: 1 })).rejects.toBeInstanceOf(NotFoundException);
  });
  it('rejects when inventory cannot be reserved', async () => {
    tx.listing.findFirst.mockResolvedValue({ id: 'listing-id', currency: 'UGX', priceMinor: 25000n });
    tx.listingInventory.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.create('user-id', { listingId: 'listing-id', quantity: 2 })).rejects.toBeInstanceOf(ConflictException);
  });
});
