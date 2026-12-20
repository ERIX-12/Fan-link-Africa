import { Body, Controller, Post } from '@nestjs/common';
import { BusinessLeadsService } from './business-leads.service';
import { CreateBusinessLeadDto } from './business-leads.dto';
@Controller('business-leads')
export class BusinessLeadsController {
  constructor(private readonly leads: BusinessLeadsService) {}
  @Post() create(@Body() dto: CreateBusinessLeadDto) { return this.leads.create(dto); }
}
