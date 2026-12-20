import { Controller, Get, Query } from '@nestjs/common';
import { CatalogService } from './catalog.service';
import { ListingsQueryDto } from './dto/listings-query.dto';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('categories')
  getCategories() {
    return this.catalog.getCategories();
  }

  @Get('listings')
  getListings(@Query() query: ListingsQueryDto) {
    return this.catalog.getListings(query);
  }
}
