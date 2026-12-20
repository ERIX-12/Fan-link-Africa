import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Query, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { BusinessLeadStatus, UserRole } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminService } from './admin.service';
import { UpdateBusinessLeadStatusDto } from './admin.dto';
type AuthenticatedRequest = Request & { user: { id: string; role: string } };
@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly admin: AdminService) {}
  @Get('business-leads') listBusinessLeads(@Query('status') status?: BusinessLeadStatus) {
    return this.admin.listBusinessLeads(status);
  }
  @Patch('business-leads/:id/status') updateBusinessLeadStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBusinessLeadStatusDto, @Req() request: AuthenticatedRequest) {
    return this.admin.updateBusinessLeadStatus(id, dto.status, request.user.id);
  }
  @Patch('users/:id/activate') activateUser(@Param('id', ParseUUIDPipe) id: string, @Req() request: AuthenticatedRequest) {
    return this.admin.activateUser(id, request.user.id);
  }
}
