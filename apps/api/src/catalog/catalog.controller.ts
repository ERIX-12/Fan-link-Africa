import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { CatalogService } from './catalog.service';
import { ListingsQueryDto } from './dto/listings-query.dto';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('categories')
  getCategories() { return this.catalog.getCategories(); }

  @Get('cities')
  getCities(@Query('q') q?: string, @Query('country') country?: string) {
    return this.catalog.getCities(q, country);
  }

  @Get('listings/:id')
  getListing(@Param('id', ParseUUIDPipe) id: string) { return this.catalog.getListing(id); }

  @Get('listings')
  getListings(@Query() query: ListingsQueryDto) { return this.catalog.getListings(query); }
}
