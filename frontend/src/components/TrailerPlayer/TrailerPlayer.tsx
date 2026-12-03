import styles from './TrailerPlayer.module.css';
import { TrailerEmbed } from './TrailerEmbed';

interface TrailerPlayerProps {
  trailerKey: string;
  title: string;
}

export function TrailerPlayer({ trailerKey, title }: TrailerPlayerProps) {
  return (
    <section className={styles.section} aria-labelledby="trailer-title">
      <h2 className={styles.title} id="trailer-title">
        Trailer
      </h2>
      <TrailerEmbed trailerKey={trailerKey} title={title} />
    </section>
  );
}
