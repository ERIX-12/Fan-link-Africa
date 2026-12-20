import { Test } from '@nestjs/testing';
import { CatalogService } from './catalog.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CatalogService', () => {
  let service: CatalogService;
  const prisma = {
    category: { findMany: jest.fn() },
    listing: { count: jest.fn(), findMany: jest.fn() },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        CatalogService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(CatalogService);
  });

  it('returns all categories so verified providers can create listings in empty categories', async () => {
    prisma.category.findMany.mockResolvedValue([
      { id: 'c1', slug: 'stay', name: 'Stay' },
      { id: 'c2', slug: 'transport', name: 'Transport' },
    ]);
    await expect(service.getCategories()).resolves.toHaveLength(2);
    expect(prisma.category.findMany).toHaveBeenCalledWith({
      select: { id: true, slug: true, name: true },
      orderBy: { name: 'asc' },
    });
  });

  it('uses bounded pagination for public listings', async () => {
    prisma.$transaction.mockResolvedValue([0, []]);
    await service.getListings({ page: 1, limit: 20 });
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
  });
});
