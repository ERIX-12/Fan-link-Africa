import { ConflictException, Injectable, UnauthorizedException, ServiceUnavailableException } from '@nestjs/common';
import { createHash, createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { AccountStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './auth.dto';
const scrypt = promisify(scryptCallback);
const PASSWORD_RESET_MESSAGE = 'If an eligible account exists for that email, password reset instructions will be sent shortly.';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}
  private async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');
    const key = (await scrypt(password, salt, 64)) as Buffer;
    return `scrypt:${salt}:${key.toString('hex')}`;
  }
  private async verifyPassword(password: string, stored: string): Promise<boolean> {
    const [scheme, salt, digest] = stored.split(':');
    if (scheme !== 'scrypt' || !salt || !digest) return false;
    const actual = (await scrypt(password, salt, 64)) as Buffer;
    const expected = Buffer.from(digest, 'hex');
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
  private issueToken(user: { id: string; role: string }): string {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: user.id, role: user.role, exp: Math.floor(Date.now()/1000)+43200 })).toString('base64url');
    const signature = createHmac('sha256', secret).update(`${header}.${payload}`).digest('base64url');
    return `${header}.${payload}.${signature}`;
  }
  async changePassword(userId:string,currentPassword:string,newPassword:string) {
    const user=await this.prisma.user.findUnique({where:{id:userId},select:{id:true,passwordHash:true}});
    if(!user?.passwordHash||!(await this.verifyPassword(currentPassword,user.passwordHash)))throw new UnauthorizedException('Current password is incorrect');
    if(currentPassword===newPassword)throw new UnauthorizedException('Choose a new password different from the current password');
    await this.prisma.user.update({where:{id:userId},data:{passwordHash:await this.hashPassword(newPassword)}});
    return {success:true};
  }
  getMe(userId: string) {
    return this.prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, phone: true, role: true, status: true, createdAt: true, profile: { select: { fullName: true, countryCode: true, language: true } } } });
  }
  async updateProfile(userId: string, dto: { fullName?: string; language?: string }) {
    return this.prisma.userProfile.upsert({ where: { userId }, create: { userId, fullName: dto.fullName?.trim(), language: dto.language ?? 'en' }, update: { ...(dto.fullName !== undefined ? { fullName: dto.fullName.trim() } : {}), ...(dto.language !== undefined ? { language: dto.language } : {}) }, select: { fullName: true, countryCode: true, language: true, updatedAt: true } });
  }
  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email }, select: { id: true } })) throw new ConflictException('An account with this email already exists');
    let user;
    try {
      user = await this.prisma.user.create({
        data: { email, phone: dto.phone, passwordHash: await this.hashPassword(dto.password), status: AccountStatus.ACTIVE,
          profile: { create: { fullName: dto.fullName.trim(), countryCode: 'UG' } } },
        select: { id: true, email: true, role: true, status: true, createdAt: true },
      });
    } catch (error: unknown) {
      // Give a clear response when the email or phone is already registered,
      // including concurrent registration attempts that pass the pre-check.
      if (error instanceof Error && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('An account with this email or phone number already exists. Sign in or use the password reset option.');
      }
      throw error;
    }
    return { user, activationRequired: false, message: 'Your supporter account is ready. You can sign in now.' };
  }
  async login(dto: LoginDto) {
    let user = await this.prisma.user.findUnique({ where: { email: dto.email.trim().toLowerCase() } });
    if (!user?.passwordHash || !(await this.verifyPassword(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    // Supporters created before this policy change may still be PENDING.
    // Activate only PENDING supporters; business-owner and suspended accounts
    // remain subject to the administrator's activation decision.
    if (user.role === 'SUPPORTER' && user.status === AccountStatus.PENDING) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { status: AccountStatus.ACTIVE },
      });
    }
    if (user.status !== AccountStatus.ACTIVE) {
      throw new UnauthorizedException('Your business account is awaiting activation. Please contact FANLINK AFRICA support.');
    }
    return { user: { id: user.id, email: user.email, role: user.role, status: user.status }, accessToken: this.issueToken(user), tokenType: 'Bearer', expiresIn: 43200 };
  }

  async requestPasswordReset(rawEmail: string) {
    const email = rawEmail.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email }, select: { id: true, email: true, passwordHash: true } });
    const apiKey = process.env.EMAIL_API_KEY;
    const sender = process.env.EMAIL_FROM;
    const appUrl = process.env.PUBLIC_APP_URL;
    if (!user?.email || !user.passwordHash) return { message: PASSWORD_RESET_MESSAGE };
    // Never create a reset token unless delivery is configured; this prevents unusable reset links.
    if (process.env.EMAIL_PROVIDER?.toLowerCase() !== 'resend' || !apiKey || !sender || !appUrl) {
      return { message: PASSWORD_RESET_MESSAGE };
    }

    const rawToken = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const now = new Date();
    await this.prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: now },
    });
    await this.prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt: new Date(now.getTime() + 30 * 60 * 1000) },
    });

    const resetUrl = `${appUrl.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(rawToken)}`;
    const emailPayload = {
      from: sender,
      to: [user.email],
      subject: 'Reset your FANLINK AFRICA password',
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#10251f"><h2>Reset your password</h2><p>We received a request to reset your FANLINK AFRICA password.</p><p><a href="${resetUrl}" style="display:inline-block;background:#143d31;color:#fff;padding:14px 22px;text-decoration:none">Reset password</a></p><p>This link expires in 30 minutes and can only be used once. If you did not request this, you can ignore this email.</p></div>`,
      text: `Reset your FANLINK AFRICA password using this link: ${resetUrl}\\n\\nThis link expires in 30 minutes and can only be used once. If you did not request this, ignore this email.`,
    };
    let delivered = false;
    for (let attempt = 0; attempt < 2 && !delivered; attempt += 1) {
      try {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(emailPayload),
          signal: AbortSignal.timeout(12_000),
        });
        if (response.ok) { delivered = true; break; }
        if (response.status < 500 && response.status !== 429) break;
      } catch {
        // Retry one transient network or timeout failure.
      }
      if (attempt === 0) await new Promise(resolve => setTimeout(resolve, 700));
    }
    if (!delivered) {
      await this.prisma.passwordResetToken.updateMany({ where: { tokenHash, usedAt: null }, data: { usedAt: new Date() } });
      throw new ServiceUnavailableException('Password reset email could not be sent. Please try again later.');
    }
    return { message: PASSWORD_RESET_MESSAGE };
  }

  async resetPassword(rawToken: string, newPassword: string) {
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const token = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, expiresAt: true, usedAt: true },
    });
    const now = new Date();
    if (!token || token.usedAt || token.expiresAt <= now) {
      throw new UnauthorizedException('This password reset link is invalid or has expired. Request a new one.');
    }
    const passwordHash = await this.hashPassword(newPassword);
    await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.passwordResetToken.updateMany({
        where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (claimed.count !== 1) throw new UnauthorizedException('This password reset link is invalid or has expired. Request a new one.');
      await tx.user.update({ where: { id: token.userId }, data: { passwordHash } });
      await tx.passwordResetToken.updateMany({
        where: { userId: token.userId, usedAt: null },
        data: { usedAt: now },
      });
    });
    return { success: true, message: 'Your password has been updated. You can now sign in.' };
  }
}
