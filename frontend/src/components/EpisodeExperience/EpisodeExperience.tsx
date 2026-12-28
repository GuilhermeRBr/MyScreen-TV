'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { api } from '@/lib/api';
import { tmdbImage } from '@/lib/tmdb-image';
import styles from './EpisodeExperience.module.css';

const feelings = [
  ['HAPPY', '😄', 'Feliz'], ['CONFUSED', '😕', 'Confuso'], ['SAD', '😭', 'Triste'], ['SCARED', '😨', 'Assustado'],
  ['FRUSTRATED', '😡', 'Frustrado'], ['SHOCKED', '😱', 'Chocado'], ['EXCITED', '🤩', 'Empolgado'], ['BORED', '🥱', 'Entediado'],
  ['REFLECTIVE', '🤔', 'Reflexiva'],
] as const;
const ratingNames = ['Ruim', 'Regular', 'Bom', 'Ótimo', 'Incrível'];

interface Experience {
  mine: { rating: number | null; watchPlatform: string | null; feelings: string[]; feelingsParticipated: boolean } | null;
  ratings: { total: number; distribution: Array<{ value: number; count: number; percent: number }> };
  feelings: { participants: number; distribution: Array<{ value: string; count: number; percent: number }> };
}
interface Providers { link: string | null; providers: Array<{ id: number; name: string; logoPath: string }> }

export function EpisodeExperience({ episodeTmdbId, showTmdbId }: { episodeTmdbId: number; showTmdbId: number }) {
  const [data, setData] = useState<Experience | null>(null);
  const [providers, setProviders] = useState<Providers | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const [experience, platforms] = await Promise.all([
        api.get<Experience>(`/shows/episodes/${episodeTmdbId}/experience`),
        api.get<Providers>(`/shows/${showTmdbId}/watch-providers`).catch(() => null),
      ]);
      setData(experience); setProviders(platforms);
    } catch { setError(true); } finally { setLoading(false); }
  }, [episodeTmdbId, showTmdbId]);
  useEffect(() => { void load(); }, [load]);

  async function save(patch: { rating?: number | null; watchPlatform?: string | null; feelings?: string[] }) {
    if (saving) return;
    setSaving(true); setError(false);
    try { setData(await api.post<Experience>(`/shows/episodes/${episodeTmdbId}/experience`, patch)); }
    catch { setError(true); }
    finally { setSaving(false); }
  }

  if (loading) return <div className={styles.loading} aria-label="Carregando avaliações"><span /><span /><span /></div>;
  if (error && !data) return <div className={styles.error}>Não foi possível carregar as avaliações. <button onClick={() => void load()}>Tentar novamente</button></div>;
  if (!data) return null;

  const platforms = [
    ...(providers?.providers ?? []).map((p) => ({ value: `tmdb:${p.id}`, name: p.name, logoPath: p.logoPath })),
    { value: 'OTHER', name: 'Outro / não listado', logoPath: null },
    { value: 'UNOFFICIAL', name: 'Fonte não oficial', logoPath: null },
  ];
  return <div className={styles.wrap}>
    {error && <div className={styles.error} role="status">Não foi possível salvar. Tente novamente.</div>}
    <section className={styles.section} aria-labelledby="platform-title">
      <h2 id="platform-title" className={styles.title}>ONDE VOCÊ ASSISTIU?</h2>
      <p className={styles.note}>Disponibilidade da série no Brasil; sua escolha registra onde você assistiu.</p>
      <div className={styles.platforms}>
        {platforms.map((p) => <button key={p.value} className={`${styles.platform} ${data.mine?.watchPlatform === p.value ? styles.selected : ''}`} aria-pressed={data.mine?.watchPlatform === p.value} disabled={saving} onClick={() => void save({ watchPlatform: data.mine?.watchPlatform === p.value ? null : p.value })}>
          {p.logoPath ? <Image src={tmdbImage(p.logoPath, 'w92')!} alt="" width={48} height={48} className={styles.logo} /> : <span className={`${styles.platformIcon} ${p.value === 'UNOFFICIAL' ? styles.unofficialIcon : ''}`}>{p.value === 'OTHER' ? '•••' : '◉'}</span>}
          <span className={styles.platformName}>{p.name}</span>
        </button>)}
      </div>
      {providers?.link && <p className={styles.attribution}>Dados de disponibilidade: TMDB / JustWatch. <a href={providers.link} target="_blank" rel="noreferrer">Ver detalhes</a></p>}
    </section>

    <section className={styles.section} aria-labelledby="rating-title">
      <h2 id="rating-title" className={styles.title}>O QUE VOCÊ ACHOU?</h2>
      <div className={styles.ratingGrid} role="group" aria-label="Avaliar de uma a cinco estrelas">
        {ratingNames.map((name, i) => {
          const value = i + 1;
          const stat = data.ratings.distribution.find((item) => item.value === value);
          const active = data.mine?.rating === value;
          return <button key={name} className={`${styles.ratingOption} ${active ? styles.ratingActive : ''}`} disabled={saving} aria-label={`${value} estrelas: ${name}${active ? ', sua avaliação, clique novamente para remover' : ''}`} aria-pressed={active} onClick={() => void save({ rating: active ? null : value })}>
            <span className={`${styles.star} ${active ? styles.starSelected : ''}`}>★</span>
            <span className={styles.ratingName}>{name}</span>
            <span className={styles.ratingPercent}>{data.ratings.total ? `${stat?.percent ?? 0}%` : '—'}</span>
          </button>;
        })}
      </div>
      {data.ratings.total === 0 && <p className={styles.empty}>Ainda não há avaliações da comunidade.</p>}
    </section>

    <section className={styles.section} aria-labelledby="feelings-title">
      <h2 id="feelings-title" className={styles.title}>COMO VOCÊ SE SENTIU ASSISTINDO?</h2>
      <div className={styles.feelings}>{feelings.map(([value, emoji, name]) => {
        const stat = data.feelings.distribution.find((x) => x.value === value);
        const active = data.mine?.feelings.includes(value) ?? false;
        return <button key={value} className={`${styles.feeling} ${active ? styles.feelingActive : ''}`} aria-pressed={active} disabled={saving} onClick={() => void save({ feelings: active ? data.mine!.feelings.filter((x) => x !== value) : [...(data.mine?.feelings ?? []), value] })}>
          <span className={`${styles.emojiTile} ${active ? styles.emojiTileActive : ''}`}><span className={styles.emoji}>{emoji}</span></span>
          <span className={styles.feelingName}>{name}</span>
          <small className={styles.feelingPercent}>{data.feelings.participants ? `${stat?.percent ?? 0}%` : '—'}</small>
        </button>;
      })}</div>
      {data.feelings.participants === 0 ? <p className={styles.empty}>Ainda não há reações da comunidade.</p> : <p className={styles.note}>{data.feelings.participants} {data.feelings.participants === 1 ? 'pessoa participou' : 'pessoas participaram'} · percentuais podem somar mais de 100%.</p>}
    </section>
  </div>;
}
