import { AdminService } from '../admin/admin.service';

function setup(tx: Record<string, unknown>) {
  const prisma = { $transaction: (run: (client: unknown) => unknown) => run({ auditLog: { create: jest.fn() }, ...tx }) };
  return new AdminService(prisma as never, {} as never);
}
const subscription = (status: string) => ({
  id: 's1', status, startsAt: null, endsAt: null, updatedAt: new Date(),
  plan: { code: 'STARTER_MONTHLY', name: 'Starter', tier: 'STARTER', interval: 'MONTHLY' },
  business: { id: 'b1', status: 'VERIFIED', displayName: 'Inn', email: null, city: { name: 'Fort Portal' }, members: [] },
});

describe('subscription activation', () => {
  it('refuses a cancelled subscription', async () => {
    const service = setup({ businessSubscription: { findUnique: jest.fn().mockResolvedValue(subscription('CANCELLED')) } });
    await expect(service.activateBusinessSubscription('s1', 'admin', 'paid')).rejects.toThrow('cancelled');
  });
  it('renews an expired subscription with a new term', async () => {
    const updateMany = jest.fn().mockResolvedValue({ count: 1 });
    const service = setup({ businessSubscription: { findUnique: jest.fn().mockResolvedValue(subscription('EXPIRED')), updateMany } });
    const result = await service.activateBusinessSubscription('s1', 'admin', 'paid');
    expect(result.status).toBe('ACTIVE');
    expect(result.endsAt.getTime()).toBeGreaterThan(Date.now());
  });
});

describe('linking a business owner', () => {
  const business = (owners: { userId: string }[]) => ({ findUnique: jest.fn().mockResolvedValue({ id: 'b1', members: owners }) });
  const user = { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'o@example.com', role: 'SUPPORTER', status: 'ACTIVE' }), update: jest.fn() };

  it('makes a supporter the business owner', async () => {
    const upsert = jest.fn();
    await setup({ business: business([]), user, businessMember: { upsert } }).linkBusinessOwner('b1', 'O@example.com', 'admin');
    expect(upsert).toHaveBeenCalled();
    expect(user.update).toHaveBeenCalledWith({ where: { id: 'u1' }, data: { status: 'ACTIVE', role: 'BUSINESS_OWNER' } });
  });
  it('does not replace a different owner', async () => {
    await expect(setup({ business: business([{ userId: 'other' }]), user }).linkBusinessOwner('b1', 'o@example.com', 'admin')).rejects.toThrow('different owner');
  });
});
