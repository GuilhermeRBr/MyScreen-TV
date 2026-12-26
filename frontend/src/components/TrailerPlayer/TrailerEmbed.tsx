'use client';

import { useRef, useState } from 'react';
import styles from './TrailerPlayer.module.css';

interface TrailerEmbedProps {
  trailerKey: string;
  title: string;
}

export function TrailerEmbed({ trailerKey, title }: TrailerEmbedProps) {
  const [playing, setPlaying] = useState(false);
  const [size, setSize]       = useState<{ w: number; h: number } | null>(null);
  const wrapperRef            = useRef<HTMLDivElement>(null);

  function handlePlay() {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSize({ w: Math.round(rect.width), h: Math.round(rect.height) });
    setPlaying(true);
  }

  if (playing && size) {
    /*
     * O YouTube mobile renderiza o player em tamanho fixo interno (geralmente 480×270).
     * Para contornar isso sem depender do comportamento interno do YouTube,
     * passamos o tamanho real do container como atributos width/height do iframe
     * e usamos CSS para garantir que o elemento HTML ocupa 100% do wrapper.
     *
     * O scale só é necessário se o YouTube ignorar os atributos — nesse caso
     * escalamos o iframe inteiro para cobrir o container.
     *
     * Referência: iframe rect mostra 448×252, computed mostra 480×270.
     * Isso significa que o YouTube fixou 480×270 independente dos atributos.
     * Solução: usar scale para que 480×270 preencha 448×252 (scale = 448/480 = 0.933).
     * Mas como 480 > 448, precisamos deixar o iframe overflow e cortar com overflow: hidden.
     *
     * Abordagem final: iframe com 480×270 fixo + scale(containerW/480) + transformOrigin center
     * para centralizar o player escalado dentro do container.
     */
    const iframeW = 480;
    const iframeH = 270;

    // Scale para que o iframe de 480×270 preencha o container
    const scaleX = size.w / iframeW;
    const scaleY = size.h / iframeH;
    // Usa o maior para cobrir o container inteiro (nenhum espaço preto)
    const scale  = Math.max(scaleX, scaleY);

    // Offset para centralizar após o scale
    const offsetX = (size.w - iframeW * scale) / 2;
    const offsetY = (size.h - iframeH * scale) / 2;

    return (
      <div
        className={styles.videoWrapper}
        style={{ width: size.w, height: size.h }}
      >
        <iframe
          src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          width={iframeW}
          height={iframeH}
          title={`Trailer de ${title}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{
            border: 0,
            display: 'block',
            width:  iframeW,
            height: iframeH,
            transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`,
            transformOrigin: 'top left',
          }}
        />
      </div>
    );
  }

  return (
    <div className={styles.videoWrapper} ref={wrapperRef}>
      <button
        className={styles.thumbnailBtn}
        onClick={handlePlay}
        aria-label={`Reproduzir trailer de ${title}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.thumbnail}
          src={`https://img.youtube.com/vi/${trailerKey}/mqdefault.jpg`}
          alt=""
          aria-hidden="true"
        />
        <span className={styles.playIcon} aria-hidden="true">
          <svg viewBox="0 0 68 48" width="64" height="45">
            <path
              d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z"
              fill="#ff0000"
            />
            <path d="M45 24 27 14v20" fill="#fff" />
          </svg>
        </span>
      </button>
    </div>
  );
}
