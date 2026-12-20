import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request & { user?: { id: string; role: string } }>();
    const header = request.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : '';
    const secret = process.env.JWT_SECRET;
    if (!token || !secret || secret.length < 32) throw new UnauthorizedException();
    const parts = token.split('.');
    if (parts.length !== 3) throw new UnauthorizedException();
    const expected = createHmac('sha256', secret).update(`${parts[0]}.${parts[1]}`).digest();
    let supplied: Buffer;
    try { supplied = Buffer.from(parts[2], 'base64url'); } catch { throw new UnauthorizedException(); }
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) throw new UnauthorizedException();
    try {
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString()) as { sub?: string; role?: string; exp?: number };
      if (!payload.sub || !payload.role || !payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) throw new UnauthorizedException();
      request.user = { id: payload.sub, role: payload.role };
      return true;
    } catch { throw new UnauthorizedException(); }
  }
}
