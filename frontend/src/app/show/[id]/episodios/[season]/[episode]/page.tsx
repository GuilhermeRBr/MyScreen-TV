import { notFound } from 'next/navigation';
import { EpisodeDetailClient } from './EpisodeDetailClient';

interface EpisodeDetailPageParams {
  id: string;
  season: string;
  episode: string;
}

interface EpisodeDetail {
  id: string;
  tmdbId: number;
  episodeNumber: number;
  seasonNumber: number;
  seasonName: string;
  showId: string;
  showName: string;
  showTmdbId: number;
  name: string;
  overview: string | null;
  stillPath: string | null;
  airDate: string | null;
  runtime: number | null;
  voteAverage: number;
  voteCount: number;
  totalEpisodesInSeason: number;
  guestStars: Array<{
    id: number;
    name: string;
    character: string;
    profilePath: string | null;
  }>;
  crew: Array<{
    id: number;
    name: string;
    job: string;
    profilePath: string | null;
  }>;
}

async function getEpisodeDetail(
  showTmdbId: string,
  seasonNumber: string,
  episodeNumber: string,
): Promise<EpisodeDetail | null> {
  const apiUrl =
    process.env.BACKEND_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    'http://localhost:3001';

  try {
    const res = await fetch(
      `${apiUrl}/shows/${showTmdbId}/seasons/${seasonNumber}/episodes/${episodeNumber}`,
      { cache: 'no-store' },
    );

    if (!res.ok) return null;
    return res.json() as Promise<EpisodeDetail>;
  } catch {
    return null;
  }
}

export default async function EpisodeDetailPage({
  params,
}: {
  params: EpisodeDetailPageParams;
}) {
  const episode = await getEpisodeDetail(params.id, params.season, params.episode);

  if (!episode) {
    notFound();
  }

  return (
    <EpisodeDetailClient
      episode={episode}
      showTmdbId={params.id}
    />
  );
}
