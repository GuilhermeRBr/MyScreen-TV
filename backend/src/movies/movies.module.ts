import { Module } from '@nestjs/common';
import { MoviesService } from './movies.service';
import { MoviesController } from './movies.controller';
import { TmdbModule } from '../tmdb/tmdb.module';
import { PrismaModule } from '../prisma/prisma.module';
import { MovieExperienceService } from './movie-experience.service';

@Module({
  imports: [TmdbModule, PrismaModule],
  controllers: [MoviesController],
  providers: [MoviesService, MovieExperienceService],
  exports: [MoviesService],
})
export class MoviesModule {}
