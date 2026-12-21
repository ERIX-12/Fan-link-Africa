import { IsEnum } from 'class-validator';
import { AutomationTaskType } from '@prisma/client';

export class CreateAutomationJobDto {
  @IsEnum(AutomationTaskType)
  taskType!: AutomationTaskType;
}
