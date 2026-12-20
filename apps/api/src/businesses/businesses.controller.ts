import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { BusinessesService } from './businesses.service';
import { CreateBusinessDto, CreateListingDto, UpdateInventoryDto } from './businesses.dto';
type AuthenticatedRequest = Request & { user: { id: string; role: string } };

@Controller('businesses')
export class BusinessesController {
  constructor(private readonly businesses: BusinessesService) {}
  @Post() createApplication(@Body() dto: CreateBusinessDto) { return this.businesses.createPublicApplication(dto); }
  @Get('mine') @UseGuards(AuthGuard) listMine(@Req() req: AuthenticatedRequest) { return this.businesses.listMine(req.user.id); }
  @Get(':id') @UseGuards(AuthGuard) getMine(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) { return this.businesses.getMine(req.user.id, id); }
  @Post(':id/listings/:listingId/submit') @UseGuards(AuthGuard) submitListing(@Param('id', ParseUUIDPipe) id: string, @Param('listingId', ParseUUIDPipe) listingId: string, @Req() req: AuthenticatedRequest) { return this.businesses.submitListing(req.user.id, id, listingId); }
  @Get(':id/bookings') @UseGuards(AuthGuard) listBookings(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) { return this.businesses.listBookings(req.user.id, id); }
  @Post(':id/listings') @UseGuards(AuthGuard) createListing(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateListingDto, @Req() req: AuthenticatedRequest) { return this.businesses.createListing(req.user.id, id, dto); }
  @Patch(':id/listings/:listingId/inventory') @UseGuards(AuthGuard) updateInventory(@Param('id', ParseUUIDPipe) id: string, @Param('listingId', ParseUUIDPipe) listingId: string, @Body() dto: UpdateInventoryDto, @Req() req: AuthenticatedRequest) { return this.businesses.updateInventory(req.user.id, id, listingId, dto.availableUnits); }
}
