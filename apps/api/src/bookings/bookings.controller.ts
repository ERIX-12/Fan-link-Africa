import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './bookings.dto';

@Controller('bookings')
@UseGuards(AuthGuard)
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}
  @Post()
  create(@Req() request: Request & { user: { id: string } }, @Body() dto: CreateBookingDto) {
    return this.bookings.create(request.user.id, dto);
  }
}
