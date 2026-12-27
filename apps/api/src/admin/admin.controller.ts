import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { BusinessLeadStatus, BusinessStatus, DestinationStatus, ListingStatus, PartnerCampaignStatus, SupportTicketStatus, UserRole } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminService } from './admin.service';
import { UpdateBusinessLeadStatusDto, UpdateBusinessStatusDto, UpdateListingStatusDto, UpdatePartnerCampaignStatusDto, UpdateSupportTicketStatusDto, ActivateBusinessSubscriptionDto, LinkBusinessOwnerDto } from './admin.dto';
type AuthenticatedRequest = Request & { user: { id: string; role: string } };
@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
 constructor(private readonly admin: AdminService) {}
 @Get('overview') overview() { return this.admin.overview(); }
 @Get('finance') finance() { return this.admin.finance(); }
 @Get('partner-campaigns') listPartnerCampaigns(@Query('status') status?:PartnerCampaignStatus){return this.admin.listPartnerCampaigns(status);}
 @Patch('partner-campaigns/:id/status') updatePartnerCampaign(@Param('id',ParseUUIDPipe) id:string,@Body() dto:UpdatePartnerCampaignStatusDto,@Req() req:AuthenticatedRequest){return this.admin.updatePartnerCampaignStatus(id,dto.status,req.user.id);}
 @Get('support') listSupportTickets(@Query('status') status?:SupportTicketStatus) { return this.admin.listSupportTickets(status); }
 @Patch('support/:id/status') updateSupportTicket(@Param('id',ParseUUIDPipe) id:string,@Body() dto:UpdateSupportTicketStatusDto,@Req() req:AuthenticatedRequest){return this.admin.updateSupportTicket(id,dto.status,req.user.id);}
 @Get('audit') audit() { return this.admin.listAudit(); }
 @Get('users') listUsers() { return this.admin.listUsers(); }

 @Get('destinations') listDestinations(@Query('status') status?:DestinationStatus,@Query('section') section?:string){return this.admin.listDestinations(status,section);}
 @Post('destinations/import') importDestinations(@Body() body:{entries:Array<{section:string;name:string;city:string;detail:string;href:string;action:string;kind:string}>},@Req() req:AuthenticatedRequest){return this.admin.importDestinations(body.entries,req.user.id);}
 @Patch('destinations/:id') updateDestination(@Param('id',ParseUUIDPipe) id:string,@Body() body:{name?:string;city?:string;detail?:string;href?:string;action?:string;kind?:string;section?:string;status?:DestinationStatus},@Req() req:AuthenticatedRequest){return this.admin.updateDestination(id,body,req.user.id);}

 @Get('listings') listListings(@Query('status') status?: ListingStatus) { return this.admin.listListings(status); }
 @Patch('listings/:id/status') updateListingStatus(@Param('id', ParseUUIDPipe) id:string, @Body() dto:UpdateListingStatusDto, @Req() req:AuthenticatedRequest) { return this.admin.updateListingStatus(id,dto.status,req.user.id); }
 @Get('business-leads') listBusinessLeads(@Query('status') status?: BusinessLeadStatus) { return this.admin.listBusinessLeads(status); }
 @Patch('business-leads/:id/status') updateBusinessLeadStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBusinessLeadStatusDto, @Req() req: AuthenticatedRequest) { return this.admin.updateBusinessLeadStatus(id, dto.status, req.user.id); }
 @Get('business-subscriptions') listBusinessSubscriptions(@Query('status') status?: 'PENDING_REVIEW' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED') { return this.admin.listBusinessSubscriptions(status); }
 @Patch('business-subscriptions/:id/activate') activateBusinessSubscription(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ActivateBusinessSubscriptionDto, @Req() req: AuthenticatedRequest) { return this.admin.activateBusinessSubscription(id, req.user.id, dto.note); }
 @Get('businesses') listBusinesses(@Query('status') status?: BusinessStatus) { return this.admin.listBusinesses(status); }
 @Patch('businesses/:id/status') updateBusinessStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBusinessStatusDto, @Req() req: AuthenticatedRequest) { return this.admin.updateBusinessStatus(id, dto.status, req.user.id); }
 @Patch('businesses/:id/owner') linkBusinessOwner(@Param('id', ParseUUIDPipe) id: string, @Body() dto: LinkBusinessOwnerDto, @Req() req: AuthenticatedRequest) { return this.admin.linkBusinessOwner(id, dto.email, req.user.id); }
 @Patch('users/:id/activate') activateUser(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) { return this.admin.activateUser(id, req.user.id); }
 @Post('bookings/expire') expireBookings(@Req() req: AuthenticatedRequest) { return this.admin.expireBookings(req.user.id); }
}
