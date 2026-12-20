import { IsEmail, IsIn, IsString, Matches, MaxLength, MinLength } from 'class-validator';
export class CreateBusinessLeadDto {
  @IsString() @MinLength(2) @MaxLength(160) businessName!: string;
  @IsString() @MinLength(2) @MaxLength(120) contactName!: string;
  @IsEmail() @MaxLength(254) email!: string;
  @Matches(/^\+?[0-9 ()-]{8,20}$/) phone!: string;
  @IsIn(['Kampala', 'Hoima', 'Entebbe', 'Fort Portal', 'Other']) city!: string;
  @IsIn(['Accommodation', 'Transport', 'Food and dining', 'Tourism and experiences', 'Other services']) category!: string;
}
