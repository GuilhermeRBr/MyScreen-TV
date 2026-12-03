'use client';

import Image from 'next/image';
import Link from 'next/link';
import styles from './PosterCard.module.css';
import { tmdbImage } from '@/lib/tmdb-image';
import { IconStar } from '@/components/icons';

interface PosterCardProps {
  title: string;
  posterPath: string | null;
  href: string;
  progressPercent?: number;
  rating?: number | null;
  onClick?: () => void;
}

export function PosterCard({
  title,
  posterPath,
  href,
  progressPercent,
  rating,
  onClick,
}: PosterCardProps) {
  const imageUrl = tmdbImage(posterPath, 'w342');
  const ratingDisplay = rating ? rating.toFixed(1) : null;

  return (
    <Link href={href} className={styles.card} aria-label={title} onClick={onClick}>
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={title}
          fill
          sizes="(max-width: 480px) 33vw, (max-width: 768px) 20vw, (max-width: 1024px) 17vw, 160px"
          className={styles.image}
        />
      ) : (
        <div className={styles.placeholder} aria-hidden="true">
          {title}
        </div>
      )}

      {ratingDisplay !== null && (
        <div className={styles.ratingBadge} aria-label={`Avaliação: ${ratingDisplay}`}>
          <IconStar width={10} height={10} aria-hidden="true" />
          <span>{ratingDisplay}</span>
        </div>
      )}

      {progressPercent !== undefined && (
        <div className={styles.progressBar} aria-hidden="true">
          <div
            className={styles.progressFill}
            style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
          />
        </div>
      )}
    </Link>
  );
}
