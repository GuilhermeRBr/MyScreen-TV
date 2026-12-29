import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Env } from '../env.validation';
import {
  TmdbAggregateCredits,
  TmdbContentRatings,
  TmdbCredits,
  TmdbEpisodeDetail,
  TmdbMovie,
  TmdbMovieSearchItem,
  TmdbReleaseDates,
  TmdbSearchResult,
  TmdbSeason,
  TmdbShow,
  TmdbShowSearchItem,
  TmdbVideos,
} from './tmdb.types';

@Injectable()
export class TmdbClient {
  private readonly logger = new Logger(TmdbClient.name);
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(private readonly config: ConfigService<Env>) {
    this.baseUrl = config.get<string>('TMDB_BASE_URL', { infer: true })!;
    this.apiKey = config.get<string>('TMDB_API_KEY', { infer: true })!;
  }

  async getShow(tmdbId: number): Promise<TmdbShow> {
    return this.get<TmdbShow>(`/tv/${tmdbId}`);
  }

  async getShowWatchProviders(tmdbId: number): Promise<{
    results: Record<string, { link?: string; flatrate?: Array<{ provider_id: number; provider_name: string; logo_path: string }> }>;
  }> {
    return this.getWithoutLanguage(`/tv/${tmdbId}/watch/providers`);
  }

  async getMovieWatchProviders(tmdbId: number): Promise<{
    results: Record<string, { link?: string; flatrate?: Array<{ provider_id: number; provider_name: string; logo_path: string }> }>;
  }> {
    return this.getWithoutLanguage(`/movie/${tmdbId}/watch/providers`);
  }

  async getShowCredits(tmdbId: number): Promise<TmdbAggregateCredits> {
    return this.get<TmdbAggregateCredits>(`/tv/${tmdbId}/aggregate_credits`);
  }

  async getShowContentRatings(tmdbId: number): Promise<TmdbContentRatings> {
    // Content ratings são independentes de idioma.
    return this.getWithoutLanguage<TmdbContentRatings>(
      `/tv/${tmdbId}/content_ratings`,
    );
  }

  async getSeason(showTmdbId: number, seasonNumber: number): Promise<TmdbSeason> {
    return this.get<TmdbSeason>(`/tv/${showTmdbId}/season/${seasonNumber}`);
  }

  async getEpisodeDetail(
    showTmdbId: number,
    seasonNumber: number,
    episodeNumber: number,
  ): Promise<TmdbEpisodeDetail> {
    return this.get<TmdbEpisodeDetail>(
      `/tv/${showTmdbId}/season/${seasonNumber}/episode/${episodeNumber}`,
    );
  }

  async getMovie(tmdbId: number): Promise<TmdbMovie> {
    return this.get<TmdbMovie>(`/movie/${tmdbId}`);
  }

  async getMovieCredits(tmdbId: number): Promise<TmdbCredits> {
    return this.get<TmdbCredits>(`/movie/${tmdbId}/credits`);
  }

  async getMovieReleaseDates(tmdbId: number): Promise<TmdbReleaseDates> {
    // Busca sem parâmetro de idioma — release_dates são independentes de locale.
    return this.getWithoutLanguage<TmdbReleaseDates>(
      `/movie/${tmdbId}/release_dates`,
    );
  }

  async getMovieVideos(tmdbId: number): Promise<TmdbVideos> {
    // Não passa language aqui: o TMDB filtraria por pt-BR e retornaria
    // lista vazia para a maioria dos filmes (trailers em português são raros).
    // Buscamos sem idioma para obter todos os vídeos disponíveis.
    return this.getWithoutLanguage<TmdbVideos>(`/movie/${tmdbId}/videos`);
  }

  async getShowVideos(tmdbId: number): Promise<TmdbVideos> {
    return this.getWithoutLanguage<TmdbVideos>(`/tv/${tmdbId}/videos`);
  }

  async searchShows(
    query: string,
    page = 1,
  ): Promise<TmdbSearchResult<TmdbShowSearchItem>> {
    return this.get<TmdbSearchResult<TmdbShowSearchItem>>('/search/tv', {
      query,
      page: String(page),
    });
  }

  async searchMovies(
    query: string,
    page = 1,
  ): Promise<TmdbSearchResult<TmdbMovieSearchItem>> {
    return this.get<TmdbSearchResult<TmdbMovieSearchItem>>('/search/movie', {
      query,
      page: String(page),
    });
  }

  async getPopularShows(page = 1): Promise<TmdbSearchResult<TmdbShowSearchItem>> {
    return this.get<TmdbSearchResult<TmdbShowSearchItem>>('/tv/popular', {
      page: String(page),
    });
  }

  async getPopularMovies(page = 1): Promise<TmdbSearchResult<TmdbMovieSearchItem>> {
    return this.get<TmdbSearchResult<TmdbMovieSearchItem>>('/movie/popular', {
      page: String(page),
    });
  }

  async getTrendingShows(): Promise<TmdbSearchResult<TmdbShowSearchItem>> {
    return this.get<TmdbSearchResult<TmdbShowSearchItem>>('/trending/tv/week');
  }

  async getTrendingMovies(): Promise<TmdbSearchResult<TmdbMovieSearchItem>> {
    return this.get<TmdbSearchResult<TmdbMovieSearchItem>>('/trending/movie/week');
  }

  async getShowRecommendations(
    tmdbId: number,
    page = 1,
  ): Promise<TmdbSearchResult<TmdbShowSearchItem>> {
    return this.get<TmdbSearchResult<TmdbShowSearchItem>>(
      `/tv/${tmdbId}/recommendations`,
      { page: String(page) },
    );
  }

  async getMovieRecommendations(
    tmdbId: number,
    page = 1,
  ): Promise<TmdbSearchResult<TmdbMovieSearchItem>> {
    return this.get<TmdbSearchResult<TmdbMovieSearchItem>>(
      `/movie/${tmdbId}/recommendations`,
      { page: String(page) },
    );
  }

  private async get<T>(
    path: string,
    params: Record<string, string> = {},
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    url.searchParams.set('api_key', this.apiKey);
    url.searchParams.set('language', 'pt-BR');

    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    this.logger.debug(`TMDB GET ${path}`);

    const response = await fetch(url.toString());

    if (!response.ok) {
      this.logger.error(`TMDB erro ${response.status} para ${path}`);
      throw new Error(`TMDB API retornou ${response.status}`);
    }

    return response.json() as Promise<T>;
  }

  // Igual ao get(), mas sem o parâmetro language — usado para endpoints
  // cujos resultados são independentes de idioma (ex: vídeos/trailers).
  private async getWithoutLanguage<T>(
    path: string,
    params: Record<string, string> = {},
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    url.searchParams.set('api_key', this.apiKey);

    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    this.logger.debug(`TMDB GET (sem idioma) ${path}`);

    const response = await fetch(url.toString());

    if (!response.ok) {
      this.logger.error(`TMDB erro ${response.status} para ${path}`);
      throw new Error(`TMDB API retornou ${response.status}`);
    }

    return response.json() as Promise<T>;
  }
}
