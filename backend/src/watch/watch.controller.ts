import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiCookieAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { WatchService } from './watch.service';
import { BatchMarkSeasonsDto } from './dto/batch-mark-seasons.dto';
import { BatchMarkEpisodesDto } from './dto/batch-mark-episodes.dto';
import { ToggleEpisodeDto } from './dto/toggle-episode.dto';
import { RewatchEpisodeDto } from './dto/rewatch-episode.dto';
import { ToggleMovieDto } from './dto/toggle-movie.dto';
import { UpsertShowSubscriptionDto } from './dto/upsert-show-subscription.dto';
import { AddByTmdbDto } from './dto/add-by-tmdb.dto';
import { BatchStatusDto } from './dto/batch-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { WATCH_SWAGGER } from './messages/watch.swagger';

@ApiTags('Watch')
@ApiCookieAuth('access_token')
@Controller('watch')
@UseGuards(JwtAuthGuard)
export class WatchController {
  constructor(private readonly watchService: WatchService) {}

  @Post('episodes/toggle')
  @ApiOperation(WATCH_SWAGGER.toggleEpisode.operation)
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.toggleEpisode.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.toggleEpisode.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.toggleEpisode.responses[404] })
  toggleEpisode(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ToggleEpisodeDto,
  ) {
    return this.watchService.toggleEpisodeWatched(user.sub, dto.episodeId);
  }

  @Post('episodes/rewatch')
  @ApiOperation(WATCH_SWAGGER.rewatchEpisode.operation)
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.rewatchEpisode.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.rewatchEpisode.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.rewatchEpisode.responses[404] })
  rewatchEpisode(
    @CurrentUser() user: JwtPayload,
    @Body() dto: RewatchEpisodeDto,
  ) {
    return this.watchService.rewatchEpisode(user.sub, dto.episodeId);
  }

  @Post('episodes/rewatch-decrement')
  @ApiOperation(WATCH_SWAGGER.rewatchEpisodeDecrement.operation)
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.rewatchEpisodeDecrement.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.rewatchEpisodeDecrement.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.rewatchEpisodeDecrement.responses[404] })
  rewatchEpisodeDecrement(
    @CurrentUser() user: JwtPayload,
    @Body() dto: RewatchEpisodeDto,
  ) {
    return this.watchService.rewatchEpisodeDecrement(user.sub, dto.episodeId);
  }

  @Delete('episodes/:episodeId')
  @ApiOperation(WATCH_SWAGGER.unwatchEpisode.operation)
  @ApiParam({ name: 'episodeId', description: 'UUID do episódio', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.unwatchEpisode.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.unwatchEpisode.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.unwatchEpisode.responses[404] })
  unwatchEpisode(
    @CurrentUser() user: JwtPayload,
    @Param('episodeId', ParseUUIDPipe) episodeId: string,
  ) {
    return this.watchService.unwatchEpisode(user.sub, episodeId);
  }

  @Post('episodes/batch-mark')
  @ApiOperation(WATCH_SWAGGER.batchMarkEpisodes.operation)
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.batchMarkEpisodes.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.batchMarkEpisodes.responses[401] })
  batchMarkEpisodes(
    @CurrentUser() user: JwtPayload,
    @Body() dto: BatchMarkEpisodesDto,
  ) {
    return this.watchService.batchMarkEpisodesWatched(user.sub, dto.episodeIds);
  }

  @Post('seasons/batch-mark')
  @ApiOperation(WATCH_SWAGGER.batchMarkSeasons.operation)
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.batchMarkSeasons.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.batchMarkSeasons.responses[401] })
  batchMarkSeasons(
    @CurrentUser() user: JwtPayload,
    @Body() dto: BatchMarkSeasonsDto,
  ) {
    return this.watchService.batchMarkSeasonsWatched(user.sub, dto.seasonIds);
  }

  @Post('seasons/:seasonId/mark-all')
  @ApiOperation(WATCH_SWAGGER.markSeasonWatched.operation)
  @ApiParam({ name: 'seasonId', description: 'UUID da temporada', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.markSeasonWatched.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.markSeasonWatched.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.markSeasonWatched.responses[404] })
  markSeasonWatched(
    @CurrentUser() user: JwtPayload,
    @Param('seasonId', ParseUUIDPipe) seasonId: string,
  ) {
    return this.watchService.markSeasonWatched(user.sub, seasonId);
  }

  @Delete('seasons/:seasonId/mark-all')
  @ApiOperation(WATCH_SWAGGER.unmarkSeasonWatched.operation)
  @ApiParam({ name: 'seasonId', description: 'UUID da temporada', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.unmarkSeasonWatched.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.unmarkSeasonWatched.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.unmarkSeasonWatched.responses[404] })
  unmarkSeasonWatched(
    @CurrentUser() user: JwtPayload,
    @Param('seasonId', ParseUUIDPipe) seasonId: string,
  ) {
    return this.watchService.unmarkSeasonWatched(user.sub, seasonId);
  }

  @Get('shows/:showId/watched-episodes')
  @ApiOperation({
    summary: 'IDs dos episódios assistidos de uma série',
    description: 'Retorna a lista de episódios que o usuário assistiu para a série informada, com o respectivo contador de reassistidos.',
  })
  @ApiParam({ name: 'showId', description: 'UUID interno da série' })
  @ApiResponse({ status: 200, description: 'Array de { episodeId, rewatchCount }.' })
  @ApiResponse({ status: 401, description: 'Não autenticado.' })
  async getWatchedEpisodeIds(
    @CurrentUser() user: JwtPayload,
    @Param('showId', ParseUUIDPipe) showId: string,
  ) {
    const map = await this.watchService.getWatchedEpisodeIds(user.sub, showId);
    const watchedEpisodes = Array.from(map.entries()).map(([episodeId, rewatchCount]) => ({
      episodeId,
      rewatchCount,
    }));
    return { watchedEpisodes };
  }

  @Get('episodes/:episodeId/status')
  @ApiOperation({
    summary: 'Status de um episódio individual',
    description: 'Retorna se o usuário assistiu o episódio, o contador de reassistidas e a data em que assistiu.',
  })
  @ApiParam({ name: 'episodeId', description: 'UUID interno do episódio' })
  @ApiResponse({ status: 200, description: '{ watched, rewatchCount, watchedAt }.' })
  @ApiResponse({ status: 401, description: 'Não autenticado.' })
  async getEpisodeStatus(
    @CurrentUser() user: JwtPayload,
    @Param('episodeId', ParseUUIDPipe) episodeId: string,
  ) {
    return this.watchService.getEpisodeWatchStatus(user.sub, episodeId);
  }

  @Get('shows/:showId/progress')
  @ApiOperation(WATCH_SWAGGER.getShowProgress.operation)
  @ApiParam({ name: 'showId', description: 'UUID da série', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.getShowProgress.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.getShowProgress.responses[401] })
  getShowProgress(
    @CurrentUser() user: JwtPayload,
    @Param('showId', ParseUUIDPipe) showId: string,
  ) {
    return this.watchService.getShowProgress(user.sub, showId);
  }

  @Get('movies/:movieId/status')
  @ApiOperation(WATCH_SWAGGER.getMovieStatus.operation)
  @ApiParam({ name: 'movieId', description: 'UUID interno do filme', example: '550e8400-e29b-41d4-a716-446655440001' })
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.getMovieStatus.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.getMovieStatus.responses[401] })
  getMovieStatus(
    @CurrentUser() user: JwtPayload,
    @Param('movieId', ParseUUIDPipe) movieId: string,
  ) {
    return this.watchService.getMovieWatchStatus(user.sub, movieId);
  }

  @Delete('movies/:movieId')
  @ApiOperation(WATCH_SWAGGER.removeFromList.operation)
  @ApiParam({ name: 'movieId', description: 'UUID interno do filme', example: '550e8400-e29b-41d4-a716-446655440001' })
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.removeFromList.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.removeFromList.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.removeFromList.responses[404] })
  removeFromList(
    @CurrentUser() user: JwtPayload,
    @Param('movieId', ParseUUIDPipe) movieId: string,
  ) {
    return this.watchService.removeMovieFromList(user.sub, movieId);
  }

  @Post('movies/toggle')
  @ApiOperation(WATCH_SWAGGER.toggleMovie.operation)
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.toggleMovie.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.toggleMovie.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.toggleMovie.responses[404] })
  toggleMovie(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ToggleMovieDto,
  ) {
    return this.watchService.toggleMovieWatched(user.sub, dto.movieId);
  }

  @Post('movies/rewatch')
  @ApiOperation(WATCH_SWAGGER.rewatchMovie.operation)
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.rewatchMovie.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.rewatchMovie.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.rewatchMovie.responses[404] })
  rewatchMovie(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ToggleMovieDto,
  ) {
    return this.watchService.rewatchMovie(user.sub, dto.movieId);
  }

  @Post('movies/rewatch-decrement')
  @ApiOperation(WATCH_SWAGGER.rewatchMovieDecrement.operation)
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.rewatchMovieDecrement.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.rewatchMovieDecrement.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.rewatchMovieDecrement.responses[404] })
  rewatchMovieDecrement(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ToggleMovieDto,
  ) {
    return this.watchService.rewatchMovieDecrement(user.sub, dto.movieId);
  }

  @Post('movies/watchlist')
  @ApiOperation(WATCH_SWAGGER.addToWatchlist.operation)
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.addToWatchlist.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.addToWatchlist.responses[401] })
  addToWatchlist(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ToggleMovieDto,
  ) {
    return this.watchService.addToWatchlist(user.sub, dto.movieId);
  }

  @Post('by-tmdb/add')
  @ApiOperation(WATCH_SWAGGER.addByTmdb.operation)
  @ApiQuery({ name: 'type', enum: ['movie', 'show'], description: 'Tipo do item' })
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.addByTmdb.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.addByTmdb.responses[401] })
  addByTmdb(
    @CurrentUser() user: JwtPayload,
    @Query('type', new ParseEnumPipe(['movie', 'show'])) type: 'movie' | 'show',
    @Body() dto: AddByTmdbDto,
  ) {
    if (type === 'movie') {
      return this.watchService.addMovieToWatchlistByTmdbId(user.sub, dto.tmdbId);
    }
    return this.watchService.addShowToListByTmdbId(user.sub, dto.tmdbId);
  }

  @Delete('by-tmdb/remove')
  @ApiOperation(WATCH_SWAGGER.removeByTmdb.operation)
  @ApiQuery({ name: 'type', enum: ['movie', 'show'], description: 'Tipo do item' })
  @ApiQuery({ name: 'tmdbId', type: Number, description: 'ID do item no TMDB' })
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.removeByTmdb.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.removeByTmdb.responses[401] })
  removeByTmdb(
    @CurrentUser() user: JwtPayload,
    @Query('type', new ParseEnumPipe(['movie', 'show'])) type: 'movie' | 'show',
    @Query('tmdbId') tmdbIdStr: string,
  ) {
    return this.watchService.removeByTmdbId(user.sub, Number(tmdbIdStr), type);
  }

  @Get('by-tmdb/status')
  @ApiOperation(WATCH_SWAGGER.statusByTmdb.operation)
  @ApiQuery({ name: 'type', enum: ['movie', 'show'], description: 'Tipo do item' })
  @ApiQuery({ name: 'tmdbId', type: Number, description: 'ID do item no TMDB' })
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.statusByTmdb.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.statusByTmdb.responses[401] })
  statusByTmdb(
    @CurrentUser() user: JwtPayload,
    @Query('type', new ParseEnumPipe(['movie', 'show'])) type: 'movie' | 'show',
    @Query('tmdbId') tmdbIdStr: string,
  ) {
    return this.watchService.getStatusByTmdbId(user.sub, Number(tmdbIdStr), type);
  }

  @Get('stats')
  @ApiOperation(WATCH_SWAGGER.getStats.operation)
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.getStats.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.getStats.responses[401] })
  getStats(@CurrentUser() user: JwtPayload) {
    return this.watchService.getUserStats(user.sub);
  }

  @Get('movies')
  @ApiOperation(WATCH_SWAGGER.getUserMovies.operation)
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.getUserMovies.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.getUserMovies.responses[401] })
  getUserMovies(@CurrentUser() user: JwtPayload) {
    return this.watchService.getUserMovieWatches(user.sub);
  }

  @Get('subscriptions')
  @ApiOperation(WATCH_SWAGGER.getUserSubscriptions.operation)
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.getUserSubscriptions.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.getUserSubscriptions.responses[401] })
  getUserSubscriptions(@CurrentUser() user: JwtPayload) {
    return this.watchService.getUserShowSubscriptions(user.sub);
  }

  @Get('shows/:showId/subscription')
  @ApiOperation(WATCH_SWAGGER.getShowSubscriptionStatus.operation)
  @ApiParam({ name: 'showId', description: 'UUID interno da série', example: '550e8400-e29b-41d4-a716-446655440002' })
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.getShowSubscriptionStatus.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.getShowSubscriptionStatus.responses[401] })
  getShowSubscriptionStatus(
    @CurrentUser() user: JwtPayload,
    @Param('showId', ParseUUIDPipe) showId: string,
  ) {
    return this.watchService.getShowSubscriptionStatus(user.sub, showId);
  }

  @Post('shows/subscribe')
  @ApiOperation(WATCH_SWAGGER.upsertShowSubscription.operation)
  @ApiResponse({ status: 201, description: WATCH_SWAGGER.upsertShowSubscription.responses[201] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.upsertShowSubscription.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.upsertShowSubscription.responses[404] })
  upsertShowSubscription(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpsertShowSubscriptionDto,
  ) {
    return this.watchService.upsertShowSubscription(user.sub, dto.showId, dto.status);
  }

  @Delete('shows/:showId')
  @ApiOperation(WATCH_SWAGGER.removeShowSubscription.operation)
  @ApiParam({ name: 'showId', description: 'UUID interno da série', example: '550e8400-e29b-41d4-a716-446655440002' })
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.removeShowSubscription.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.removeShowSubscription.responses[401] })
  @ApiResponse({ status: 404, description: WATCH_SWAGGER.removeShowSubscription.responses[404] })
  removeShowSubscription(
    @CurrentUser() user: JwtPayload,
    @Param('showId', ParseUUIDPipe) showId: string,
  ) {
    return this.watchService.removeShowSubscription(user.sub, showId);
  }

  @Get('recently-watched')
  @ApiOperation(WATCH_SWAGGER.getRecentlyWatched.operation)
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.getRecentlyWatched.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.getRecentlyWatched.responses[401] })
  getRecentlyWatched(@CurrentUser() user: JwtPayload) {
    return this.watchService.getRecentlyWatched(user.sub);
  }

  @Get('subscriptions/with-progress')
  @ApiOperation(WATCH_SWAGGER.getSubscriptionsWithProgress.operation)
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.getSubscriptionsWithProgress.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.getSubscriptionsWithProgress.responses[401] })
  getSubscriptionsWithProgress(@CurrentUser() user: JwtPayload) {
    return this.watchService.getSubscriptionsWithProgress(user.sub);
  }

  @Post('by-tmdb/status-batch')
  @ApiOperation(WATCH_SWAGGER.batchStatus.operation)
  @ApiResponse({ status: 200, description: WATCH_SWAGGER.batchStatus.responses[200] })
  @ApiResponse({ status: 401, description: WATCH_SWAGGER.batchStatus.responses[401] })
  getBatchStatus(
    @CurrentUser() user: JwtPayload,
    @Body() dto: BatchStatusDto,
  ) {
    return this.watchService.getBatchStatus(user.sub, dto.items);
  }
}
