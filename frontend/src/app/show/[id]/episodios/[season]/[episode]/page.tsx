'use client';

import { use, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { EpisodeModal, type EpisodeDetail } from '@/components/EpisodeModal/EpisodeModal';
import styles from './loading.module.css';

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
  const closingRef = useRef(false);

  const [detail, setDetail] = useState<EpisodeDetail | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get<EpisodeDetail>(`/shows/${id}/seasons/${season}/episodes/${episode}`)
      .then((data) => { if (!cancelled) setDetail(data); })
      .catch(() => { if (!cancelled) setNotFound(true); });
    return () => { cancelled = true; };
  }, [id, season, episode]);

  function handleClose() {
    if (closingRef.current) return;
    closingRef.current = true;
    router.push(`/show/${id}/episodios`);
  }

  if (notFound) return null;

  if (!detail) {
    return (
      <div className={styles.overlay} aria-hidden="true">
        <div className={styles.panel}>
          <div className={styles.stillSkeleton} />
          <div className={styles.content}>
            <div className={styles.lineSkeleton} style={{ width: '45%', height: 12 }} />
            <div className={styles.lineSkeleton} style={{ width: '80%', height: 22 }} />
            <div className={styles.lineSkeleton} style={{ width: '60%', height: 12 }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <EpisodeModal
      showTmdbId={id}
      initialEpisode={detail}
      onClose={handleClose}
    />
  );
}
