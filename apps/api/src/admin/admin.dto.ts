import { IsEnum } from 'class-validator';
import { BusinessLeadStatus } from '@prisma/client';
export class UpdateBusinessLeadStatusDto {
  @IsEnum(BusinessLeadStatus) status!: BusinessLeadStatus;
}
