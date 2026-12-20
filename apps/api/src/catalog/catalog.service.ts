import { Injectable } from '@nestjs/common';
import { Prisma, ListingStatus, BusinessStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ListingsQueryDto } from './dto/listings-query.dto';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async getCategories() {
    return this.prisma.category.findMany({
      where: { listings: { some: { status: ListingStatus.PUBLISHED, business: { status: BusinessStatus.VERIFIED } } } },
      select: { id: true, slug: true, name: true },
      orderBy: { name: 'asc' },
    });
  }

  getCities(q?: string, country?: string) {
    return this.prisma.city.findMany({
      where: {
        ...(q?.trim() ? { name: { contains: q.trim(), mode: 'insensitive' } } : {}),
        ...(country?.trim() ? { country: { iso2: country.trim().toUpperCase() } } : {}),
      },
      select: { id: true, name: true, timezone: true, country: { select: { iso2: true, name: true, defaultCurrency: true } } },
      orderBy: [{ country: { name: 'asc' } }, { name: 'asc' }],
      take: 100,
    });
  }

  async getListings(query: ListingsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Prisma.ListingWhereInput = {
      status: ListingStatus.PUBLISHED,
      business: { status: BusinessStatus.VERIFIED, ...(query.city ? { city: { name: { equals: query.city, mode: 'insensitive' } } } : {}) },
      ...(query.category ? { category: { slug: query.category } } : {}),
      ...(query.q ? { OR: [{ title: { contains: query.q, mode: 'insensitive' } }, { description: { contains: query.q, mode: 'insensitive' } }] } : {}),
    };
    const [total, items] = await this.prisma.$transaction([
      this.prisma.listing.count({ where }),
      this.prisma.listing.findMany({
        where,
        select: { id: true, title: true, description: true, currency: true, priceMinor: true, category: { select: { slug: true, name: true } }, business: { select: { displayName: true, city: { select: { name: true, timezone: true, country: { select: { iso2: true, name: true } } } } } } },
        orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit,
      }),
    ]);
    return { page, limit, total, items: items.map((item) => ({ ...item, priceMinor: item.priceMinor.toString() })) };
  }
}
