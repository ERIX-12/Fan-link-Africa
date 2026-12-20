import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { BusinessesService } from './businesses.service';
import { CreateBusinessDto } from './businesses.dto';
type AuthenticatedRequest = Request & { user: { id: string; role: string } };
@Controller('businesses')
@UseGuards(AuthGuard)
export class BusinessesController {
  constructor(private readonly businesses: BusinessesService) {}
  @Post() create(@Body() dto: CreateBusinessDto, @Req() req: AuthenticatedRequest) { return this.businesses.create(req.user.id, dto); }
  @Get('mine') listMine(@Req() req: AuthenticatedRequest) { return this.businesses.listMine(req.user.id); }
  @Get(':id') getMine(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) { return this.businesses.getMine(req.user.id, id); }
}
