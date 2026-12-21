import { UnauthorizedException } from '@nestjs/common';
import { AccountStatus, UserRole } from '@prisma/client';
import { scryptSync } from 'node:crypto';
import { AuthService } from './auth.service';

function passwordHash(password: string) {
  const salt = 'a1b2c3d4e5f60718293a4b5c6d7e8f90';
  return 'scrypt:' + salt + ':' + scryptSync(password, salt, 64).toString('hex');
}

describe('AuthService authentication', () => {
  const prisma = {
    user: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    userProfile: { upsert: jest.fn() },
    passwordResetToken: { updateMany: jest.fn(), create: jest.fn(), findUnique: jest.fn() },
  };
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-hmac-validation';
    service = new AuthService(prisma as never);
  });

  it('authenticates an existing account with a password shorter than the current registration minimum', async () => {
    const user = {
      id: 'user-1', email: 'legacy@example.com', role: UserRole.SUPPORTER,
      status: AccountStatus.ACTIVE, passwordHash: passwordHash('short7'),
    };
    prisma.user.findUnique.mockResolvedValue(user);

    const result = await service.login({ email: ' LEGACY@example.com ', password: 'short7' });

    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'legacy@example.com' } });
    expect(result.user).toEqual({ id: 'user-1', email: 'legacy@example.com', role: UserRole.SUPPORTER, status: AccountStatus.ACTIVE });
    expect(result.accessToken.split('.')).toHaveLength(3);
  });

  it('activates a pending legacy supporter on successful sign-in', async () => {
    const pending = {
      id: 'user-2', email: 'pending@example.com', role: UserRole.SUPPORTER,
      status: AccountStatus.PENDING, passwordHash: passwordHash('supporter-password'),
    };
    const active = { ...pending, status: AccountStatus.ACTIVE };
    prisma.user.findUnique.mockResolvedValue(pending);
    prisma.user.update.mockResolvedValue(active);

    const result = await service.login({ email: 'pending@example.com', password: 'supporter-password' });

    expect(prisma.user.update).toHaveBeenCalledWith({ where: { id: 'user-2' }, data: { status: AccountStatus.ACTIVE } });
    expect(result.user.status).toBe(AccountStatus.ACTIVE);
  });

  it('rejects an incorrect password without issuing a token', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-3', email: 'person@example.com', role: UserRole.SUPPORTER,
      status: AccountStatus.ACTIVE, passwordHash: passwordHash('correct-password'),
    });

    await expect(service.login({ email: 'person@example.com', password: 'incorrect' }))
      .rejects.toBeInstanceOf(UnauthorizedException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('creates new supporter accounts with normalized email and an scrypt password hash', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: 'user-4', email: 'new@example.com', role: UserRole.SUPPORTER,
      status: AccountStatus.ACTIVE, createdAt: new Date('2026-01-01T00:00:00Z'),
    });

    const result = await service.register({
      email: ' New@Example.com ', fullName: 'New Supporter', password: 'a-long-enough-password',
    });

    expect(prisma.user.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        email: 'new@example.com',
        status: AccountStatus.ACTIVE,
        passwordHash: expect.stringMatching(/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/),
        profile: { create: { fullName: 'New Supporter', countryCode: 'UG' } },
      }),
    }));
    expect(result.user.email).toBe('new@example.com');
  });
});
