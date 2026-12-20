import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AccountStatus, UserRole } from '@prisma/client';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: { id: string; role: string } }>();
    const header = request.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : '';
    const secret = process.env.JWT_SECRET;
    if (!token || !secret || secret.length < 32) throw new UnauthorizedException();
    const parts = token.split('.');
    if (parts.length !== 3) throw new UnauthorizedException();
    try {
      const headerPayload = JSON.parse(Buffer.from(parts[0], 'base64url').toString()) as { alg?: string; typ?: string };
      if (headerPayload.alg !== 'HS256' || headerPayload.typ !== 'JWT') throw new UnauthorizedException();
      const expected = createHmac('sha256', secret).update(`${parts[0]}.${parts[1]}`).digest();
      const supplied = Buffer.from(parts[2], 'base64url');
      if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) throw new UnauthorizedException();
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString()) as { sub?: string; role?: UserRole; exp?: number };
      if (!payload.sub || !payload.role || !Number.isInteger(payload.exp) || (payload.exp ?? 0) <= Math.floor(Date.now() / 1000)) throw new UnauthorizedException();
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, role: true, status: true } });
      if (!user || user.status !== AccountStatus.ACTIVE || user.role !== payload.role) throw new UnauthorizedException();
      request.user = { id: user.id, role: user.role };
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}
