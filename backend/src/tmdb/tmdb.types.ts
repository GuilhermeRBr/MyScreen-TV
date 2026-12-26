export interface TmdbShow {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  last_air_date: string;
  status: string;
  networks: Array<{ name: string }>;
  genres: Array<{ id: number; name: string }>;
  vote_average: number;
  vote_count: number;
  episode_run_time: number[];
  seasons: TmdbSeasonSummary[];
}

export interface TmdbSeasonSummary {
  id: number;
  season_number: number;
  name: string;
  overview: string;
  poster_path: string | null;
  air_date: string;
  episode_count: number;
}

export interface TmdbSeason {
  id: number;
  season_number: number;
  name: string;
  overview: string;
  poster_path: string | null;
  air_date: string;
  episodes: TmdbEpisode[];
}

export interface TmdbEpisode {
  id: number;
  episode_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  air_date: string;
  runtime: number | null;
}

/** Detalhe completo de um episódio individual — /tv/{id}/season/{n}/episode/{n} */
export interface TmdbEpisodeDetail {
  id: number;
  episode_number: number;
  season_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  air_date: string;
  runtime: number | null;
  vote_average: number;
  vote_count: number;
  crew: Array<{
    id: number;
    name: string;
    job: string;
    profile_path: string | null;
  }>;
  guest_stars: Array<{
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
    order: number;
  }>;
}

export interface TmdbMovie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number | null;
  genres: Array<{ id: number; name: string }>;
  vote_average: number;
  vote_count: number;
}

export interface TmdbReleaseDatesResult {
  iso_3166_1: string;
  release_dates: Array<{
    certification: string;
    type: number;
  }>;
}

export interface TmdbReleaseDates {
  results: TmdbReleaseDatesResult[];
}

export interface TmdbContentRatingsResult {
  iso_3166_1: string;
  rating: string;
}

export interface TmdbContentRatings {
  results: TmdbContentRatingsResult[];
}

export interface TmdbCredits {
  cast: TmdbCastMember[];
}

// Usado por /movie/{id}/credits
export interface TmdbCastMember {
  id: number;
  name: string;
  profile_path: string | null;
  character: string;
  order: number;
}

// Usado por /tv/{id}/aggregate_credits
export interface TmdbAggregateCastMember {
  id: number;
  name: string;
  profile_path: string | null;
  roles: Array<{ character: string; episode_count: number }>;
  order: number;
}

export interface TmdbAggregateCredits {
  cast: TmdbAggregateCastMember[];
}

export interface TmdbSearchResult<T> {
  results: T[];
  total_results: number;
  total_pages: number;
  page: number;
}

export interface TmdbShowSearchItem {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  first_air_date: string;
  vote_average: number;
}

export interface TmdbMovieSearchItem {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  vote_average: number;
}

export interface TmdbVideoResult {
  id: string;
  key: string;
  site: string;
  type: string;
  official: boolean;
}

export interface TmdbVideos {
  results: TmdbVideoResult[];
}

export interface TmdbMovieTrendingItem extends TmdbMovieSearchItem {
  trailerKey: string | null;
}
