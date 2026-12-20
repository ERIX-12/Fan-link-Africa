import {Body,Controller,Post} from '@nestjs/common';import {SupportService} from './support.service';import {CreateSupportTicketDto} from './support.dto';
@Controller('support') export class SupportController { constructor(private readonly support:SupportService){} @Post('tickets') create(@Body() dto:CreateSupportTicketDto){return this.support.create(dto);} }
