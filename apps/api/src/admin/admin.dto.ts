import { IsEnum } from 'class-validator';
import { BusinessLeadStatus, BusinessStatus, ListingStatus } from '@prisma/client';
export class UpdateBusinessLeadStatusDto { @IsEnum(BusinessLeadStatus) status!: BusinessLeadStatus; }
export class UpdateBusinessStatusDto { @IsEnum(BusinessStatus) status!: BusinessStatus; }

export class UpdateListingStatusDto { @IsEnum(ListingStatus) status!: ListingStatus; }
