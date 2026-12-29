import {
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Post,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { UpdateEpisodeExperienceDto } from '../shows/dto/update-episode-experience.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { MoviesService } from './movies.service';
import { MOVIES_SWAGGER } from './messages/movies.swagger';

@ApiTags('Movies')
@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Get('popular')
  @ApiOperation(MOVIES_SWAGGER.getPopular.operation)
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiResponse({ status: 200, description: MOVIES_SWAGGER.getPopular.responses[200] })
  getPopular(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.moviesService.getPopular(page);
  }

  @Get('feed')
  @ApiOperation(MOVIES_SWAGGER.getFeed.operation)
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiResponse({ status: 200, description: MOVIES_SWAGGER.getFeed.responses[200] })
  getFeed(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.moviesService.getPopularFeed(page);
  }

  @Get('trending')
  @ApiOperation(MOVIES_SWAGGER.getTrending.operation)
  @ApiResponse({ status: 200, description: MOVIES_SWAGGER.getTrending.responses[200] })
  getTrending() {
    return this.moviesService.getTrending();
  }

  @Get('search')
  @ApiOperation(MOVIES_SWAGGER.search.operation)
  @ApiQuery({ name: 'q', required: true, type: String, example: 'Inception' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiResponse({ status: 200, description: MOVIES_SWAGGER.search.responses[200] })
  search(
    @Query('q') query: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.moviesService.search(query, page);
  }

  @Get(':tmdbId')
  @ApiOperation(MOVIES_SWAGGER.getDetail.operation)
  @ApiParam({ name: 'tmdbId', type: Number, example: 27205, description: 'ID do filme no TMDB' })
  @ApiResponse({ status: 200, description: MOVIES_SWAGGER.getDetail.responses[200] })
  @ApiResponse({ status: 404, description: MOVIES_SWAGGER.getDetail.responses[404] })
  getDetail(@Param('tmdbId', ParseIntPipe) tmdbId: number) {
    return this.moviesService.getMovieDetail(tmdbId);
  }

  @Get(':tmdbId/watch-providers')
  getWatchProviders(@Param('tmdbId', ParseIntPipe) tmdbId: number) {
    return this.moviesService.getBrazilWatchProviders(tmdbId);
  }

  @Get(':tmdbId/experience')
  @UseGuards(OptionalJwtAuthGuard)
  getExperience(@Param('tmdbId', ParseIntPipe) tmdbId: number, @Req() req: Request & { user?: { sub?: string } }) {
    return this.moviesService.getExperience(tmdbId, req.user?.sub);
  }

  @Post(':tmdbId/experience')
  @UseGuards(JwtAuthGuard)
  updateExperience(
    @Param('tmdbId', ParseIntPipe) tmdbId: number,
    @Req() req: Request & { user: { sub: string } },
    @Body() dto: UpdateEpisodeExperienceDto,
  ) {
    return this.moviesService.updateExperience(tmdbId, req.user.sub, dto);
  }

  @Get(':tmdbId/recommendations')
  @ApiOperation(MOVIES_SWAGGER.getRecommendations.operation)
  @ApiParam({ name: 'tmdbId', type: Number, example: 27205, description: 'ID do filme no TMDB' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiResponse({ status: 200, description: MOVIES_SWAGGER.getRecommendations.responses[200] })
  @ApiResponse({ status: 404, description: MOVIES_SWAGGER.getRecommendations.responses[404] })
  getRecommendations(
    @Param('tmdbId', ParseIntPipe) tmdbId: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.moviesService.getRecommendations(tmdbId, page);
  }
}
