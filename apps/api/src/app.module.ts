import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { BusinessLeadsModule } from './business-leads/business-leads.module';
import { CatalogModule } from './catalog/catalog.module';
import { HealthController } from './health/health.controller';
import { HealthService } from './health/health.service';
import { PrismaModule } from './prisma/prisma.module';
@Module({
  imports: [PrismaModule, AuthModule, CatalogModule, BookingsModule, BusinessLeadsModule],
  controllers: [HealthController],
  providers: [HealthService],
})
export class AppModule {}
