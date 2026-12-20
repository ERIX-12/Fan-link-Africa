import { Module } from '@nestjs/common';
import { BusinessLeadsController } from './business-leads.controller';
import { BusinessLeadsService } from './business-leads.service';
@Module({ controllers: [BusinessLeadsController], providers: [BusinessLeadsService] })
export class BusinessLeadsModule {}
