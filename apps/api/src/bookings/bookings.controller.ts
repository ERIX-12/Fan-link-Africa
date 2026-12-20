import { BadRequestException, Body, Controller, Get, Headers, Patch, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './bookings.dto';

@Controller('bookings')
@UseGuards(AuthGuard)
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Patch(':id/cancel') cancel(@Param('id', ParseUUIDPipe) id: string, @Req() request: Request & { user: { id: string } }) { return this.bookings.cancel(request.user.id, id); }

  @Get('mine')
  listMine(@Req() request: Request & { user: { id: string } }) {
    return this.bookings.listMine(request.user.id);
  }

  @Post()
  create(
    @Req() request: Request & { user: { id: string } },
    @Body() dto: CreateBookingDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    if (!idempotencyKey || idempotencyKey.length > 128 || !/^[A-Za-z0-9._:-]{8,128}$/.test(idempotencyKey)) {
      throw new BadRequestException('A valid Idempotency-Key header (8–128 safe characters) is required');
    }
    return this.bookings.create(request.user.id, dto, idempotencyKey);
  }
}
