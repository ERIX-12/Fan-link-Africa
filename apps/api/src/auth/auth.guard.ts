import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AccountStatus } from '@prisma/client';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service';

type TokenPayload = { sub?: string; role?: string; exp?: number };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: { id: string; role: string } }>();
    const authorization = request.headers.authorization;
    const bearer = authorization?.startsWith('Bearer ') ? authorization.slice(7) : undefined;
    const cookie = request.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith('fanlink_session='));
    const cookieToken = cookie ? decodeURIComponent(cookie.slice('fanlink_session='.length)) : undefined;
    const token = bearer || cookieToken || '';
    const secret = process.env.JWT_SECRET;
    if (!token || !secret || secret.length < 32) throw new UnauthorizedException();

    let payload: TokenPayload;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) throw new Error('Malformed token');
      const tokenHeader = JSON.parse(Buffer.from(parts[0], 'base64url').toString()) as { alg?: string; typ?: string };
      if (tokenHeader.alg !== 'HS256' || tokenHeader.typ !== 'JWT') throw new Error('Unsupported token');
      const expected = createHmac('sha256', secret).update(`${parts[0]}.${parts[1]}`).digest();
      const supplied = Buffer.from(parts[2], 'base64url');
      if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) throw new Error('Invalid signature');
      payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString()) as TokenPayload;
      if (!payload.sub || !payload.role || !Number.isInteger(payload.exp) || (payload.exp ?? 0) <= Math.floor(Date.now() / 1000)) throw new Error('Invalid claims');
    } catch {
      throw new UnauthorizedException();
    }

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, role: true, status: true } });
    if (!user || user.status !== AccountStatus.ACTIVE || user.role !== payload.role) throw new UnauthorizedException();
    request.user = { id: user.id, role: user.role };
    return true;
  }
}
