import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
export class CreateSupportTicketDto { @IsString() @MinLength(2) @MaxLength(100) name!: string; @IsEmail() @MaxLength(254) email!: string; @IsString() @MinLength(4) @MaxLength(160) subject!: string; @IsString() @MinLength(10) @MaxLength(5000) message!: string; }
