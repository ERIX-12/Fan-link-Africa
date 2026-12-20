import { IsEnum } from 'class-validator';
import { BusinessLeadStatus, BusinessStatus } from '@prisma/client';
export class UpdateBusinessLeadStatusDto { @IsEnum(BusinessLeadStatus) status!: BusinessLeadStatus; }
export class UpdateBusinessStatusDto { @IsEnum(BusinessStatus) status!: BusinessStatus; }
