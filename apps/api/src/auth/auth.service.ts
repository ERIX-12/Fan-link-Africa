import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { AccountStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './auth.dto';
const scrypt = promisify(scryptCallback);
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
    const user = await this.prisma.user.create({
      data: { email, phone: dto.phone, passwordHash: await this.hashPassword(dto.password), status: AccountStatus.PENDING,
        profile: { create: { fullName: dto.fullName.trim(), countryCode: 'UG' } } },
      select: { id: true, email: true, role: true, status: true, createdAt: true },
    });
    return { user, activationRequired: true, message: 'Account activation is required before sign-in.' };
  }
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.trim().toLowerCase() } });
    if (!user?.passwordHash || !(await this.verifyPassword(dto.password, user.passwordHash)) || user.status !== AccountStatus.ACTIVE) {
      throw new UnauthorizedException('Email or password is incorrect, or the account is not active');
    }
    return { user: { id: user.id, email: user.email, role: user.role, status: user.status }, accessToken: this.issueToken(user), tokenType: 'Bearer', expiresIn: 43200 };
  }
}
