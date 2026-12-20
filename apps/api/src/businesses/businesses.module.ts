import { Module } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { BusinessesController } from './businesses.controller';
import { BusinessesService } from './businesses.service';
@Module({ controllers: [BusinessesController], providers: [BusinessesService, AuthGuard] })
export class BusinessesModule {}
