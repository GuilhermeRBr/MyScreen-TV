'use client';

import styles from './TrailerPlayer.module.css';

interface TrailerEmbedProps {
  trailerKey: string;
  title: string;
}

export function TrailerEmbed({ trailerKey, title }: TrailerEmbedProps) {
  return (
    <div className={styles.iframeWrapper}>
      <iframe
        className={styles.iframe}
        src={`https://www.youtube-nocookie.com/embed/${trailerKey}?rel=0&modestbranding=1`}
        title={`Trailer de ${title}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
