import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TmdbClient } from './tmdb.client';
import { TmdbEpisodeDetail } from './tmdb.types';
import { Show, Season, Episode, Movie } from '@prisma/client';

// Cache de 6 meses conforme termos da TMDB
const SYNC_CACHE_MS = 6 * 30 * 24 * 60 * 60 * 1000;

/** Resultado de upsertShowShallow — inclui os números de temporada a enfileirar. */
export interface UpsertShowShallowResult {
  show: Show;
  /** Números de temporada (season_number > 0) ainda não sincronizados. */
  pendingSeasonNumbers: number[];
}

@Injectable()
export class TmdbService {
  private readonly logger = new Logger(TmdbService.name);
  private readonly providerCache = new Map<number, { expiresAt: number; data: { link: string | null; providers: Array<{ id: number; name: string; logoPath: string }> } }>();
  private readonly movieProviderCache = new Map<number, { expiresAt: number; data: { link: string | null; providers: Array<{ id: number; name: string; logoPath: string }> } }>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly tmdb: TmdbClient,
  ) {}

  // ---------------------------------------------------------------------------
  // Shows
  // ---------------------------------------------------------------------------

  /**
   * Sincroniza apenas os dados principais da série e o elenco (operação rápida,
   * executada de forma síncrona na requisição do usuário).
   *
   * As temporadas e episódios são delegados ao worker de background via
   * ShowSyncProcessor — o chamador é responsável por enfileirar o job
   * com os `pendingSeasonNumbers` retornados.
   *
   * Retorna o show salvo e a lista de temporadas que precisam ser enfileiradas.
   * Se o cache estiver fresco, retorna `pendingSeasonNumbers: []`.
   */
  async upsertShowShallow(tmdbId: number): Promise<UpsertShowShallowResult> {
    const existing = await this.prisma.show.findUnique({
      where: { tmdbId },
    });

    if (existing && this.isFreshCache(existing.lastSyncedAt)) {
      return { show: existing, pendingSeasonNumbers: [] };
    }

    this.logger.log(`Sincronizando série tmdbId=${tmdbId}`);

    const [tmdbShow, tmdbCredits, tmdbContentRatings] = await Promise.all([
      this.tmdb.getShow(tmdbId),
      this.tmdb.getShowCredits(tmdbId),
      this.tmdb.getShowContentRatings(tmdbId),
    ]);

    // Extrai a classificação indicativa do Brasil (BR).
    const certification =
      tmdbContentRatings.results.find((r) => r.iso_3166_1 === 'BR')?.rating ??
      null;

    const show = await this.prisma.show.upsert({
      where: { tmdbId },
      create: {
        tmdbId: tmdbShow.id,
        name: tmdbShow.name,
        originalName: tmdbShow.original_name,
        overview: tmdbShow.overview,
        posterPath: tmdbShow.poster_path,
        backdropPath: tmdbShow.backdrop_path,
        firstAirDate: tmdbShow.first_air_date
          ? new Date(tmdbShow.first_air_date)
          : null,
        lastAirDate: tmdbShow.last_air_date
          ? new Date(tmdbShow.last_air_date)
          : null,
        status: tmdbShow.status,
        network: tmdbShow.networks[0]?.name ?? null,
        genres: tmdbShow.genres.map((g) => g.name),
        voteAverage: tmdbShow.vote_average,
        voteCount: tmdbShow.vote_count,
        episodeRuntime: tmdbShow.episode_run_time[0] ?? null,
        certification,
        lastSyncedAt: new Date(),
      },
      update: {
        name: tmdbShow.name,
        originalName: tmdbShow.original_name,
        overview: tmdbShow.overview,
        posterPath: tmdbShow.poster_path,
        backdropPath: tmdbShow.backdrop_path,
        firstAirDate: tmdbShow.first_air_date
          ? new Date(tmdbShow.first_air_date)
          : null,
        lastAirDate: tmdbShow.last_air_date
          ? new Date(tmdbShow.last_air_date)
          : null,
        status: tmdbShow.status,
        network: tmdbShow.networks[0]?.name ?? null,
        genres: tmdbShow.genres.map((g) => g.name),
        voteAverage: tmdbShow.vote_average,
        voteCount: tmdbShow.vote_count,
        episodeRuntime: tmdbShow.episode_run_time[0] ?? null,
        certification,
        lastSyncedAt: new Date(),
      },
    });

    // Upsert elenco (top 20) sequencialmente para evitar race condition
    // em cast.tmdbId e showCast.(showId, castId)
    const topCast = tmdbCredits.cast.slice(0, 20);
    for (const member of topCast) {
      let cast: Awaited<ReturnType<typeof this.prisma.cast.upsert>>;

      try {
        cast = await this.prisma.cast.upsert({
          where: { tmdbId: member.id },
          create: {
            tmdbId: member.id,
            name: member.name,
            profilePath: member.profile_path,
            lastSyncedAt: new Date(),
          },
          update: {
            name: member.name,
            profilePath: member.profile_path,
            lastSyncedAt: new Date(),
          },
        });
      } catch (err: unknown) {
        // P2002 em cast.tmdbId: defensivo — busca o registro existente
        if (isP2002(err)) {
          cast = await this.prisma.cast.findFirstOrThrow({
            where: { tmdbId: member.id },
          });
        } else {
          throw err;
        }
      }

      try {
        await this.prisma.showCast.upsert({
          where: { showId_castId: { showId: show.id, castId: cast.id } },
          create: {
            showId: show.id,
            castId: cast.id,
            character: member.roles[0]?.character ?? null,
            order: member.order,
          },
          update: {
            character: member.roles[0]?.character ?? null,
            order: member.order,
          },
        });
      } catch (err: unknown) {
        // P2002 em (showId, castId): relação já existe, atualiza diretamente
        if (isP2002(err)) {
          await this.prisma.showCast.updateMany({
            where: { showId: show.id, castId: cast.id },
            data: {
              character: member.roles[0]?.character ?? null,
              order: member.order,
            },
          });
        } else {
          throw err;
        }
      }
    }

    const pendingSeasonNumbers = tmdbShow.seasons
      .filter((s) => s.season_number > 0)
      .map((s) => s.season_number);

    return { show, pendingSeasonNumbers };
  }

  async upsertSeason(
    showId: string,
    showTmdbId: number,
    seasonNumber: number,
  ): Promise<Season> {
    const existing = await this.prisma.season.findFirst({
      where: { showId, seasonNumber },
    });

    if (existing && this.isFreshCache(existing.lastSyncedAt)) {
      return existing;
    }

    const tmdbSeason = await this.tmdb.getSeason(showTmdbId, seasonNumber);

    const seasonData = {
      name: tmdbSeason.name,
      overview: tmdbSeason.overview,
      posterPath: tmdbSeason.poster_path,
      airDate: tmdbSeason.air_date ? new Date(tmdbSeason.air_date) : null,
      episodeCount: tmdbSeason.episodes.length,
      lastSyncedAt: new Date(),
    };

    let season: Season;

    try {
      season = await this.prisma.season.upsert({
        where: { tmdbId: tmdbSeason.id },
        create: {
          showId,
          tmdbId: tmdbSeason.id,
          seasonNumber: tmdbSeason.season_number,
          ...seasonData,
        },
        update: seasonData,
      });
    } catch (err: unknown) {
      // P2002 em (showId, seasonNumber): o registro já existe com tmdbId diferente.
      // Atualiza pelo par composto e relê o registro atualizado.
      if (isP2002(err)) {
        await this.prisma.season.updateMany({
          where: { showId, seasonNumber: tmdbSeason.season_number },
          data: { tmdbId: tmdbSeason.id, ...seasonData },
        });
        season = await this.prisma.season.findFirstOrThrow({
          where: { showId, seasonNumber: tmdbSeason.season_number },
        });
      } else {
        throw err;
      }
    }

    // Upsert episódios — sequencial para evitar conflito em (seasonId, episodeNumber)
    for (const ep of tmdbSeason.episodes) {
      try {
        await this.prisma.episode.upsert({
          where: { tmdbId: ep.id },
          create: {
            seasonId: season.id,
            tmdbId: ep.id,
            episodeNumber: ep.episode_number,
            name: ep.name,
            overview: ep.overview,
            stillPath: ep.still_path,
            airDate: ep.air_date ? new Date(ep.air_date) : null,
            runtime: ep.runtime,
            lastSyncedAt: new Date(),
          },
          update: {
            name: ep.name,
            overview: ep.overview,
            stillPath: ep.still_path,
            airDate: ep.air_date ? new Date(ep.air_date) : null,
            runtime: ep.runtime,
            lastSyncedAt: new Date(),
          },
        });
      } catch (err: unknown) {
        // P2002 = unique constraint — episódio já existe com outro tmdbId,
        // atualiza pelo par (seasonId, episodeNumber) diretamente
        if (isP2002(err)) {
          await this.prisma.episode.updateMany({
            where: { seasonId: season.id, episodeNumber: ep.episode_number },
            data: {
              tmdbId: ep.id,
              name: ep.name,
              overview: ep.overview,
              stillPath: ep.still_path,
              airDate: ep.air_date ? new Date(ep.air_date) : null,
              runtime: ep.runtime,
              lastSyncedAt: new Date(),
            },
          });
        } else {
          throw err;
        }
      }
    }

    return season;
  }

  // ---------------------------------------------------------------------------
  // Movies
  // ---------------------------------------------------------------------------

  async upsertMovie(tmdbId: number): Promise<Movie> {
    const existing = await this.prisma.movie.findUnique({
      where: { tmdbId },
    });

    if (existing && this.isFreshCache(existing.lastSyncedAt)) {
      return existing;
    }

    this.logger.log(`Sincronizando filme tmdbId=${tmdbId}`);

    const [tmdbMovie, tmdbCredits, tmdbReleaseDates] = await Promise.all([
      this.tmdb.getMovie(tmdbId),
      this.tmdb.getMovieCredits(tmdbId),
      this.tmdb.getMovieReleaseDates(tmdbId),
    ]);

    // Extrai a certificação do Brasil (BR). Preferência pelo tipo 3 (theatrical).
    // Fallback: qualquer entrada com certificação não vazia.
    const brEntry = tmdbReleaseDates.results.find(
      (r) => r.iso_3166_1 === 'BR',
    );
    const certification =
      brEntry?.release_dates.find(
        (rd) => rd.type === 3 && rd.certification,
      )?.certification ??
      brEntry?.release_dates.find((rd) => rd.certification)?.certification ??
      null;

    const movie = await this.prisma.movie.upsert({
      where: { tmdbId },
      create: {
        tmdbId: tmdbMovie.id,
        title: tmdbMovie.title,
        originalTitle: tmdbMovie.original_title,
        overview: tmdbMovie.overview,
        posterPath: tmdbMovie.poster_path,
        backdropPath: tmdbMovie.backdrop_path,
        releaseDate: tmdbMovie.release_date
          ? new Date(tmdbMovie.release_date)
          : null,
        runtime: tmdbMovie.runtime,
        genres: tmdbMovie.genres.map((g) => g.name),
        voteAverage: tmdbMovie.vote_average,
        voteCount: tmdbMovie.vote_count,
        certification,
        lastSyncedAt: new Date(),
      },
      update: {
        title: tmdbMovie.title,
        originalTitle: tmdbMovie.original_title,
        overview: tmdbMovie.overview,
        posterPath: tmdbMovie.poster_path,
        backdropPath: tmdbMovie.backdrop_path,
        releaseDate: tmdbMovie.release_date
          ? new Date(tmdbMovie.release_date)
          : null,
        runtime: tmdbMovie.runtime,
        genres: tmdbMovie.genres.map((g) => g.name),
        voteAverage: tmdbMovie.vote_average,
        voteCount: tmdbMovie.vote_count,
        certification,
        lastSyncedAt: new Date(),
      },
    });

    // Upsert elenco do filme (top 20) sequencialmente
    const topCast = tmdbCredits.cast.slice(0, 20);

    for (const member of topCast) {
      let cast: Awaited<ReturnType<typeof this.prisma.cast.upsert>>;

      try {
        cast = await this.prisma.cast.upsert({
          where: { tmdbId: member.id },
          create: {
            tmdbId: member.id,
            name: member.name,
            profilePath: member.profile_path,
            lastSyncedAt: new Date(),
          },
          update: {
            name: member.name,
            profilePath: member.profile_path,
            lastSyncedAt: new Date(),
          },
        });
      } catch (err: unknown) {
        // P2002 em cast.tmdbId: ator já existe com tmdbId diferente — não esperado,
        // mas tratado defensivamente buscando pelo id retornado pelo TMDB
        if (isP2002(err)) {
          cast = await this.prisma.cast.findFirstOrThrow({
            where: { tmdbId: member.id },
          });
        } else {
          throw err;
        }
      }

      try {
        await this.prisma.movieCast.upsert({
          where: { movieId_castId: { movieId: movie.id, castId: cast.id } },
          create: {
            movieId: movie.id,
            castId: cast.id,
            character: member.character,
            order: member.order,
          },
          update: {
            character: member.character,
            order: member.order,
          },
        });
      } catch (err: unknown) {
        // P2002 em (movieId, castId): relação já existe, atualiza diretamente
        if (isP2002(err)) {
          await this.prisma.movieCast.updateMany({
            where: { movieId: movie.id, castId: cast.id },
            data: {
              character: member.character,
              order: member.order,
            },
          });
        } else {
          throw err;
        }
      }
    }

    return movie;
  }

  // ---------------------------------------------------------------------------
  // Busca (passa direto para a TMDB, sem persistir)
  // ---------------------------------------------------------------------------

  async searchShows(query: string, page = 1) {
    return this.tmdb.searchShows(query, page);
  }

  async searchMovies(query: string, page = 1) {
    return this.tmdb.searchMovies(query, page);
  }

  async getPopularShows(page = 1) {
    const data = await this.tmdb.getPopularShows(page);
    return { ...data, results: shuffleArray(data.results) };
  }

  async getPopularMovies(page = 1) {
    const data = await this.tmdb.getPopularMovies(page);
    return { ...data, results: shuffleArray(data.results) };
  }

  async getTrendingShows() {
    return this.tmdb.getTrendingShows();
  }

  async getTrendingMovies() {
    return this.tmdb.getTrendingMovies();
  }

  async getTrendingMoviesWithTrailers() {
    const trending = await this.tmdb.getTrendingMovies();
    const items = trending.results.slice(0, 10);

    const withTrailers = [];
    for (const movie of items) {
      withTrailers.push({
        ...movie,
        trailerKey: await this.getMovieTrailerKey(movie.id),
      });
    }

    return { results: withTrailers };
  }

  async getPopularWithTrailers(page = 1) {
    const popular = await this.tmdb.getPopularMovies(page);
    const shuffled = shuffleArray(popular.results);

    const withTrailers = [];
    for (const movie of shuffled) {
      withTrailers.push({
        ...movie,
        trailerKey: await this.getMovieTrailerKey(movie.id),
      });
    }

    return {
      results: withTrailers,
      page: popular.page,
      total_pages: popular.total_pages,
    };
  }

  async getPopularShowsWithTrailers(page = 1) {
    const popular = await this.tmdb.getPopularShows(page);
    const shuffled = shuffleArray(popular.results);

    const withTrailers = [];
    for (const show of shuffled) {
      withTrailers.push({
        ...show,
        trailerKey: await this.getShowTrailerKey(show.id),
      });
    }

    return {
      results: withTrailers,
      page: popular.page,
      total_pages: popular.total_pages,
    };
  }

  async getShowRecommendations(tmdbId: number, page = 1) {
    const data = await this.tmdb.getShowRecommendations(tmdbId, page);
    return data;
  }

  async getMovieRecommendations(tmdbId: number, page = 1) {
    const data = await this.tmdb.getMovieRecommendations(tmdbId, page);
    return data;
  }

  // ---------------------------------------------------------------------------

  async getEpisodeDetail(
    showTmdbId: number,
    seasonNumber: number,
    episodeNumber: number,
  ): Promise<TmdbEpisodeDetail> {
    return this.tmdb.getEpisodeDetail(showTmdbId, seasonNumber, episodeNumber);
  }

  async getBrazilWatchProviders(showTmdbId: number) {
    const cached = this.providerCache.get(showTmdbId);
    if (cached && cached.expiresAt > Date.now()) return cached.data;
    const response = await this.tmdb.getShowWatchProviders(showTmdbId);
    const br = response.results?.BR;
    const data = {
      link: br?.link ?? null,
      providers: (br?.flatrate ?? []).map((p) => ({ id: p.provider_id, name: p.provider_name, logoPath: p.logo_path })),
    };
    this.providerCache.set(showTmdbId, { expiresAt: Date.now() + 6 * 60 * 60 * 1000, data });
    return data;
  }

  async getBrazilMovieWatchProviders(movieTmdbId: number) {
    const cached = this.movieProviderCache.get(movieTmdbId);
    if (cached && cached.expiresAt > Date.now()) return cached.data;
    const response = await this.tmdb.getMovieWatchProviders(movieTmdbId);
    const br = response.results?.BR;
    const data = {
      link: br?.link ?? null,
      providers: (br?.flatrate ?? []).map((p) => ({ id: p.provider_id, name: p.provider_name, logoPath: p.logo_path })),
    };
    this.movieProviderCache.set(movieTmdbId, { expiresAt: Date.now() + 6 * 60 * 60 * 1000, data });
    return data;
  }

  async getShowTrailerKey(tmdbId: number): Promise<string | null> {
    try {
      const videos = await this.tmdb.getShowVideos(tmdbId);
      return this.pickTrailerKey(videos.results);
    } catch {
      return null;
    }
  }

  async getMovieTrailerKey(tmdbId: number): Promise<string | null> {
    try {
      const videos = await this.tmdb.getMovieVideos(tmdbId);
      return this.pickTrailerKey(videos.results);
    } catch {
      return null;
    }
  }

  private pickTrailerKey(
    results: Array<{ site: string; type: string; official: boolean; key: string }>,
  ): string | null {
    const trailer =
      results.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ??
      results.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ??
      results.find((v) => v.site === 'YouTube') ??
      null;

    return trailer?.key ?? null;
  }

  private isFreshCache(lastSyncedAt: Date | null): boolean {
    if (!lastSyncedAt) return false;
    return Date.now() - lastSyncedAt.getTime() < SYNC_CACHE_MS;
  }
}

function isP2002(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: string }).code === 'P2002'
  );
}

/** Fisher-Yates shuffle — embaralha sem modificar o array original. */
function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
