import { Module } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
@Module({ controllers: [BookingsController], providers: [BookingsService, AuthGuard], exports: [BookingsService] })
export class BookingsModule {}
