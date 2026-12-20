import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { BusinessLeadStatus, BusinessStatus, UserRole } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminService } from './admin.service';
import { UpdateBusinessLeadStatusDto, UpdateBusinessStatusDto } from './admin.dto';
type AuthenticatedRequest = Request & { user: { id: string; role: string } };
@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
 constructor(private readonly admin: AdminService) {}
 @Get('business-leads') listBusinessLeads(@Query('status') status?: BusinessLeadStatus) { return this.admin.listBusinessLeads(status); }
 @Patch('business-leads/:id/status') updateBusinessLeadStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBusinessLeadStatusDto, @Req() req: AuthenticatedRequest) { return this.admin.updateBusinessLeadStatus(id, dto.status, req.user.id); }
 @Get('businesses') listBusinesses(@Query('status') status?: BusinessStatus) { return this.admin.listBusinesses(status); }
 @Patch('businesses/:id/status') updateBusinessStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBusinessStatusDto, @Req() req: AuthenticatedRequest) { return this.admin.updateBusinessStatus(id, dto.status, req.user.id); }
 @Patch('users/:id/activate') activateUser(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) { return this.admin.activateUser(id, req.user.id); }
 @Post('bookings/expire') expireBookings(@Req() req: AuthenticatedRequest) { return this.admin.expireBookings(req.user.id); }
}
