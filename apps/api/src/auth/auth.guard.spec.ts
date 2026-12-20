import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AccountStatus, UserRole } from '@prisma/client';
import { createHmac } from 'node:crypto';
import { AuthGuard } from './auth.guard';

const secret = 'test-secret-that-is-long-enough-for-hmac-validation';
function token(role = UserRole.SUPPORTER) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ sub: 'user-1', role, exp: Math.floor(Date.now() / 1000) + 600 })).toString('base64url');
  const signature = createHmac('sha256', secret).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${signature}`;
}
function context(value?: string) {
  const request: { headers: { authorization?: string }; user?: { id: string; role: string } } = { headers: {} };
  if (value) request.headers.authorization = `Bearer ${value}`;
  return { request, context: { switchToHttp: () => ({ getRequest: () => request }) } as unknown as ExecutionContext };
}

describe('AuthGuard', () => {
  const prisma = { user: { findUnique: jest.fn() } };
  let guard: AuthGuard;
  beforeEach(() => {
    process.env.JWT_SECRET = secret;
    prisma.user.findUnique.mockReset();
    guard = new AuthGuard(prisma as never);
  });

  it('accepts a valid token for an active account', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-1', role: UserRole.SUPPORTER, status: AccountStatus.ACTIVE });
    const c = context(token());
    await expect(guard.canActivate(c.context)).resolves.toBe(true);
    expect(c.request.user).toEqual({ id: 'user-1', role: UserRole.SUPPORTER });
  });

  it('rejects a valid token when the account is pending activation', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-1', role: UserRole.SUPPORTER, status: AccountStatus.PENDING });
    const c = context(token());
    await expect(guard.canActivate(c.context)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a token with an invalid signature', async () => {
    const [header, payload, signature] = token().split('.');
    const changedSignature = `${signature[0] === 'A' ? 'B' : 'A'}${signature.slice(1)}`;
    const c = context(`${header}.${payload}.${changedSignature}`);
    await expect(guard.canActivate(c.context)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('does not disguise database errors as authentication failures', async () => {
    prisma.user.findUnique.mockRejectedValue(new Error('database unavailable'));
    const c = context(token());
    await expect(guard.canActivate(c.context)).rejects.toThrow('database unavailable');
  });
});
