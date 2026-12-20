import { IsEmail, IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';
export class CreateBusinessDto {
  @IsString() @MinLength(2) @MaxLength(180) legalName!: string;
  @IsString() @MinLength(2) @MaxLength(160) displayName!: string;
  @IsUUID() cityId!: string;
  @IsOptional() @IsEmail() @MaxLength(254) email?: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
}
