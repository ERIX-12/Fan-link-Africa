import { IsEmail, IsEnum, IsString, MinLength, MaxLength } from 'class-validator';
import { BusinessLeadStatus, BusinessStatus, ListingStatus, PartnerCampaignStatus, SupportTicketStatus } from '@prisma/client';
export class UpdateBusinessLeadStatusDto { @IsEnum(BusinessLeadStatus) status!: BusinessLeadStatus; }
export class UpdateBusinessStatusDto { @IsEnum(BusinessStatus) status!: BusinessStatus; }

export class UpdateListingStatusDto { @IsEnum(ListingStatus) status!: ListingStatus; }

export class UpdateSupportTicketStatusDto { @IsEnum(SupportTicketStatus) status!: SupportTicketStatus; }

export class UpdatePartnerCampaignStatusDto { @IsEnum(PartnerCampaignStatus) status!: PartnerCampaignStatus; }

export class ActivateBusinessSubscriptionDto { @IsString() @MinLength(3) @MaxLength(500) note!: string; }

export class LinkBusinessOwnerDto { @IsEmail() @MaxLength(254) email!: string; }
