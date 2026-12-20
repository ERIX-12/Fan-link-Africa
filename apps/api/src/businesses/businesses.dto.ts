import { IsInt, IsOptional, IsString, IsUUID, IsIn, Length, Max, MaxLength, Min, MinLength } from 'class-validator';
export class CreateBusinessDto {
  @IsString() @MinLength(2) @MaxLength(180) legalName!: string;
  @IsString() @MinLength(2) @MaxLength(160) displayName!: string;
  @IsUUID() cityId!: string;
  @IsString() @IsIn(['STARTER_MONTHLY','STARTER_ANNUAL','GROWTH_MONTHLY','GROWTH_ANNUAL','PREMIUM_MONTHLY','PREMIUM_ANNUAL']) planCode!: 'STARTER_MONTHLY' | 'STARTER_ANNUAL' | 'GROWTH_MONTHLY' | 'GROWTH_ANNUAL' | 'PREMIUM_MONTHLY' | 'PREMIUM_ANNUAL';
  @IsOptional() @IsString() @MaxLength(254) email?: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
}
export class CreateListingDto {
  @IsUUID() categoryId!: string;
  @IsString() @MinLength(3) @MaxLength(160) title!: string;
  @IsOptional() @IsString() @MaxLength(4000) description?: string;
  @IsString() @Length(3, 3) currency!: string;
  @IsInt() @Min(1) @Max(1000000000) priceMinor!: number;
  @IsInt() @Min(0) @Max(1000000) availableUnits!: number;
}
export class UpdateInventoryDto {
  @IsInt() @Min(0) @Max(1000000) availableUnits!: number;
}
