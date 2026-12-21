import { IsEmail, IsString, MinLength, MaxLength, IsOptional, Matches } from 'class-validator';
export class RegisterDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(10) @MaxLength(128) password!: string;
  @IsString() @MinLength(2) @MaxLength(100) fullName!: string;
  @IsOptional() @Matches(/^\\+[1-9]\\d{7,14}$/) phone?: string;
}
export class LoginDto {
  @IsEmail() @MaxLength(254) email!: string;
  // Existing accounts may predate the current 10-character registration policy.
  // Authentication must validate the stored hash, not impose a new password policy.
  @IsString() @MinLength(1) @MaxLength(128) password!: string;
}

export class UpdateProfileDto { @IsOptional() @IsString() @MinLength(2) @MaxLength(100) fullName?: string; @IsOptional() @IsString() @MaxLength(10) language?: string; }

export class ChangePasswordDto { @IsString() @MinLength(10) @MaxLength(128) currentPassword!: string; @IsString() @MinLength(10) @MaxLength(128) newPassword!: string; }

export class RequestPasswordResetDto {
  @IsEmail() @MaxLength(254) email!: string;
}
export class ResetPasswordDto {
  @IsString() @MinLength(32) @MaxLength(256) token!: string;
  @IsString() @MinLength(10) @MaxLength(128) newPassword!: string;
}
