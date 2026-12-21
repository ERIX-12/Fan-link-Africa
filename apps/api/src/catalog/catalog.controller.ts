import { Controller, Get, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CatalogService } from './catalog.service';
import { ListingsQueryDto } from './dto/listings-query.dto';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @UseGuards(AuthGuard)
  @Get('destinations')
  getDestinations(@Query('section') section?: string) { return this.catalog.getDestinations(section); }

  @Get('categories')
  getCategories() { return this.catalog.getCategories(); }

  @Get('cities')
  getCities(@Query('q') q?: string, @Query('country') country?: string) {
    return this.catalog.getCities(q, country);
  }

  @UseGuards(AuthGuard)
  @Get('listings/:id')
  getListing(@Param('id', ParseUUIDPipe) id: string) { return this.catalog.getListing(id); }

  @UseGuards(AuthGuard)
  @Get('listings')
  getListings(@Query() query: ListingsQueryDto) { return this.catalog.getListings(query); }
}
