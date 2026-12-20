import { Module } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { FavoritesController } from './favorites.controller';
import { FavoritesService } from './favorites.service';
@Module({ controllers: [FavoritesController], providers: [FavoritesService, AuthGuard] })
export class FavoritesModule {}
