'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { EpisodeModal, type EpisodeDetail } from '@/components/EpisodeModal/EpisodeModal';

interface EpisodeDetailPageProps {
  params: Promise<{
    id: string;
    season: string;
    episode: string;
  }>;
}

export default function EpisodeDetailPage({ params }: EpisodeDetailPageProps) {
  const { id, season, episode } = use(params);
  const router = useRouter();

  const [detail, setDetail] = useState<EpisodeDetail | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api
      .get<EpisodeDetail>(`/shows/${id}/seasons/${season}/episodes/${episode}`)
      .then(setDetail)
      .catch(() => setNotFound(true));
  }, [id, season, episode]);

  function handleClose() {
    router.push(`/show/${id}/episodios`);
  }

  if (notFound) {
    return null;
  }

  if (!detail) {
    return null;
  }

  return (
    <EpisodeModal
      showTmdbId={id}
      initialEpisode={detail}
      onClose={handleClose}
    />
  );
}
