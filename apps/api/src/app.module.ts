import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { BusinessLeadsModule } from './business-leads/business-leads.module';
import { BusinessesModule } from './businesses/businesses.module';
import { CatalogModule } from './catalog/catalog.module';
import { FavoritesModule } from './favorites/favorites.module';
import { SupportModule } from './support/support.module';
import { PartnerCampaignsModule } from './partner-campaigns/partner-campaigns.module';
import { HealthController } from './health/health.controller';
import { HealthService } from './health/health.service';
import { PrismaModule } from './prisma/prisma.module';
import { AutomationModule } from './automation/automation.module';
@Module({ imports: [PrismaModule, AuthModule, CatalogModule, BookingsModule, BusinessLeadsModule, BusinessesModule, AdminModule, FavoritesModule, SupportModule, PartnerCampaignsModule, AutomationModule, ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }])], controllers: [HealthController], providers: [HealthService, { provide: APP_GUARD, useClass: ThrottlerGuard }] })
export class AppModule {}
