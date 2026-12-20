import { Injectable, NotFoundException } from '@nestjs/common';
import { AccountStatus, BusinessLeadStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  listBusinessLeads(status?: BusinessLeadStatus) {
    return this.prisma.businessLead.findMany({
      ...(status ? { where: { status } } : {}),
      orderBy: { createdAt: 'desc' }, take: 100,
      select: { id: true, businessName: true, contactName: true, email: true, phone: true, city: true, category: true, status: true, createdAt: true },
    });
  }

  async updateBusinessLeadStatus(id: string, status: BusinessLeadStatus, actorId: string) {
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.businessLead.findUnique({ where: { id }, select: { id: true, status: true } });
      if (!current) throw new NotFoundException('Business enquiry not found');
      const updated = await tx.businessLead.update({ where: { id }, data: { status } });
      await tx.auditLog.create({ data: { actorId, action: 'BUSINESS_LEAD_STATUS_UPDATED', entityType: 'BusinessLead', entityId: id, metadata: { from: current.status, to: status } } });
      return updated;
    });
  }

  async activateUser(id: string, actorId: string) {
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.user.findUnique({ where: { id }, select: { id: true, status: true } });
      if (!current) throw new NotFoundException('User not found');
      const updated = await tx.user.update({ where: { id }, data: { status: AccountStatus.ACTIVE }, select: { id: true, email: true, role: true, status: true } });
      await tx.auditLog.create({ data: { actorId, action: 'USER_ACTIVATED', entityType: 'User', entityId: id, metadata: { from: current.status, to: AccountStatus.ACTIVE } } });
      return updated;
    });
  }
}
