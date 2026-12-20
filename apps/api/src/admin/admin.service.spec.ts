import { NotFoundException } from '@nestjs/common';
import { AccountStatus, BusinessLeadStatus } from '@prisma/client';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  const tx = {
    businessLead: { findUnique: jest.fn(), update: jest.fn() },
    user: { findUnique: jest.fn(), update: jest.fn() },
    auditLog: { create: jest.fn() },
  };
  const prisma = {
    businessLead: { findMany: jest.fn() },
    $transaction: jest.fn((callback: (client: typeof tx) => unknown) => callback(tx)),
  };
  const bookings = { expirePending: jest.fn() };
  let service: AdminService;
  beforeEach(() => { jest.clearAllMocks(); service = new AdminService(prisma as never, bookings as never); });

  it('filters business enquiries by status', async () => {
    prisma.businessLead.findMany.mockResolvedValue([]);
    await service.listBusinessLeads(BusinessLeadStatus.NEW);
    expect(prisma.businessLead.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { status: BusinessLeadStatus.NEW } }));
  });

  it('records an audit entry when a business enquiry status changes', async () => {
    tx.businessLead.findUnique.mockResolvedValue({ id: 'lead-1', status: BusinessLeadStatus.NEW });
    tx.businessLead.update.mockResolvedValue({ id: 'lead-1', status: BusinessLeadStatus.CONTACTED });
    await service.updateBusinessLeadStatus('lead-1', BusinessLeadStatus.CONTACTED, 'admin-1');
    expect(tx.auditLog.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ actorId: 'admin-1', action: 'BUSINESS_LEAD_STATUS_UPDATED' }) }));
  });

  it('rejects attempts to update an unknown business enquiry', async () => {
    tx.businessLead.findUnique.mockResolvedValue(null);
    await expect(service.updateBusinessLeadStatus('missing', BusinessLeadStatus.CONTACTED, 'admin-1')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('activates a pending account and records the actor', async () => {
    tx.user.findUnique.mockResolvedValue({ id: 'user-1', status: AccountStatus.PENDING });
    tx.user.update.mockResolvedValue({ id: 'user-1', status: AccountStatus.ACTIVE });
    await service.activateUser('user-1', 'admin-1');
    expect(tx.user.update).toHaveBeenCalledWith(expect.objectContaining({ data: { status: AccountStatus.ACTIVE } }));
    expect(tx.auditLog.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ action: 'USER_ACTIVATED', actorId: 'admin-1' }) }));
  });
});
