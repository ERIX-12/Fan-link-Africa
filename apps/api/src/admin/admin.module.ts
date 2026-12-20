import { Module } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { BookingsModule } from '../bookings/bookings.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
@Module({ imports: [BookingsModule], controllers: [AdminController], providers: [AdminService, AuthGuard, RolesGuard] })
export class AdminModule {}
