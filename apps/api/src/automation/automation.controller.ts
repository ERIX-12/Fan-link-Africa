import { Controller, Get, Param, ParseUUIDPipe, Post, Body, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { UserRole } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateAutomationJobDto } from './automation.dto';
import { AutomationService } from './automation.service';

type AuthenticatedRequest = Request & { user: { id: string; role: string } };

@Controller('admin/automation')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AutomationController {
  constructor(private readonly automation: AutomationService) {}

  @Get('status')\n  getStatus() {\n    return this.automation.getStatus();\n  }\n\n  @Post('jobs')
  createJob(@Body() dto: CreateAutomationJobDto, @Req() req: AuthenticatedRequest) {
    return this.automation.createJob(req.user.id, dto.taskType);
  }

  @Get('jobs')
  listJobs() {
    return this.automation.listJobs();
  }

  @Get('jobs/:id')
  getJob(@Param('id', ParseUUIDPipe) id: string) {
    return this.automation.getJob(id);
  }
}
