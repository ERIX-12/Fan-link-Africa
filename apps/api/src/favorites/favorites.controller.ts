import { Controller, Delete, Get, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { FavoritesService } from './favorites.service';
@Controller('favorites')
@UseGuards(AuthGuard)
export class FavoritesController {
 constructor(private readonly favorites: FavoritesService) {}
 @Get() list(@Req() req: Request & { user: { id: string } }) { return this.favorites.list(req.user.id); }
 @Post(':listingId') add(@Param('listingId', ParseUUIDPipe) listingId: string, @Req() req: Request & { user: { id: string } }) { return this.favorites.add(req.user.id, listingId); }
 @Delete(':listingId') remove(@Param('listingId', ParseUUIDPipe) listingId: string, @Req() req: Request & { user: { id: string } }) { return this.favorites.remove(req.user.id, listingId); }
}
