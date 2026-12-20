import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBusinessLeadDto } from './business-leads.dto';
@Injectable()
export class BusinessLeadsService {
  constructor(private readonly prisma: PrismaService) {}
  create(dto: CreateBusinessLeadDto) {
    return this.prisma.businessLead.create({
      data: {
        businessName: dto.businessName.trim(), contactName: dto.contactName.trim(),
        email: dto.email.trim().toLowerCase(), phone: dto.phone.trim(),
        city: dto.city, category: dto.category,
      },
      select: { id: true, businessName: true, status: true, createdAt: true },
    });
  }
}
