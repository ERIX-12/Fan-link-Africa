import { Body, Controller, Get, Patch, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { ChangePasswordDto, LoginDto, RegisterDto, UpdateProfileDto, RequestPasswordResetDto, ResetPasswordDto } from './auth.dto';
import type { Request } from 'express';
import { AuthGuard } from './auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Patch('password')
  @UseGuards(AuthGuard)
  changePassword(@Req() req: Request & { user: { id: string } }, @Body() dto: ChangePasswordDto) { return this.auth.changePassword(req.user.id,dto.currentPassword,dto.newPassword); }

  @Get('me')
  @UseGuards(AuthGuard)
  me(@Req() req: Request & { user: { id: string } }) { return this.auth.getMe(req.user.id); }

  @Patch('profile')
  @UseGuards(AuthGuard)
  updateProfile(@Req() req: Request & { user: { id: string } }, @Body() dto: UpdateProfileDto) { return this.auth.updateProfile(req.user.id, dto); }

  @Post('password/forgot')
  requestPasswordReset(@Body() dto: RequestPasswordResetDto) { return this.auth.requestPasswordReset(dto.email); }

  @Post('password/reset')
  resetPassword(@Body() dto: ResetPasswordDto) { return this.auth.resetPassword(dto.token, dto.newPassword); }

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.login(dto);
    response.clearCookie('fanlink_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api' });
    response.cookie('fanlink_session', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: result.expiresIn * 1000,
    });
    return { user: result.user, tokenType: 'Cookie', expiresIn: result.expiresIn };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('fanlink_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' });
    response.clearCookie('fanlink_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api' });
    return { success: true };
  }
}
