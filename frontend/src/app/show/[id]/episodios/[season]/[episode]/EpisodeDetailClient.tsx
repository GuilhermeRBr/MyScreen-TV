'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import { tmdbImage } from '@/lib/tmdb-image';
import { api } from '@/lib/api';
import {
  IconCheck,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconStar,
  IconUser,
} from '@/components/icons';
import { WatchedEpisodeModal } from '@/components/WatchedEpisodeModal/WatchedEpisodeModal';

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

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

interface WatchStatus {
  watched: boolean;
  rewatchCount: number;
  watchedAt: string | null;
}

interface EpisodeDetailClientProps {
  episode: EpisodeDetail;
  showTmdbId: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatAirDate(date: string | null): string | null {
  if (!date) return null;
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function formatWatchedAt(date: string | null): string | null {
  if (!date) return null;
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function formatRating(value: number): string {
  return (value / 2).toFixed(1);
}

// ---------------------------------------------------------------------------
// Componente
// ---------------------------------------------------------------------------

export function EpisodeDetailClient({
  episode: initialEpisode,
  showTmdbId,
}: EpisodeDetailClientProps) {
  const router = useRouter();

  const [episode, setEpisode] = useState<EpisodeDetail>(initialEpisode);
  const [watchStatus, setWatchStatus] = useState<WatchStatus>({
    watched: false,
    rewatchCount: 0,
    watchedAt: null,
  });
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [loadingNavigation, setLoadingNavigation] = useState(false);
  const [showWatchedModal, setShowWatchedModal] = useState(false);
  const [castOpen, setCastOpen] = useState(false);

  // Cache de episódios já consultados para evitar requisições repetidas
  const episodeCache = useRef<Map<string, EpisodeDetail>>(new Map());

  // Popula o cache com o episódio inicial
  useEffect(() => {
    const key = `${episode.seasonNumber}-${episode.episodeNumber}`;
    episodeCache.current.set(key, episode);
  }, [episode]);

  // Carrega o status de assistido do episódio atual
  useEffect(() => {
    let cancelled = false;
    setLoadingStatus(true);

    api
      .get<WatchStatus>(`/watch/episodes/${episode.id}/status`)
      .then((status) => {
        if (!cancelled) setWatchStatus(status);
      })
      .catch(() => {
        // Falha silenciosa — usuário pode não estar autenticado
      })
      .finally(() => {
        if (!cancelled) setLoadingStatus(false);
      });

    return () => {
      cancelled = true;
    };
  }, [episode.id]);

  // ---- Navegação entre episódios ----

  const hasPrev =
    episode.episodeNumber > 1 || episode.seasonNumber > 1;

  // hasNext é otimista — tenta avançar e falha silenciosamente se for o último
  const hasNext = true;

  const navigateTo = useCallback(
    async (seasonNumber: number, episodeNumber: number) => {
      if (loadingNavigation) return;

      const key = `${seasonNumber}-${episodeNumber}`;

      // Se já está em cache, troca instantaneamente e atualiza a URL
      const cached = episodeCache.current.get(key);
      if (cached) {
        setEpisode(cached);
        router.push(
          `/show/${showTmdbId}/episodios/${seasonNumber}/${episodeNumber}`,
          { scroll: false },
        );
        return;
      }

      setLoadingNavigation(true);

      try {
        const detail = await api.get<EpisodeDetail>(
          `/shows/${showTmdbId}/seasons/${seasonNumber}/episodes/${episodeNumber}`,
        );
        episodeCache.current.set(key, detail);
        setEpisode(detail);
        router.push(
          `/show/${showTmdbId}/episodios/${seasonNumber}/${episodeNumber}`,
          { scroll: false },
        );
      } catch {
        // Episódio não existe — ignora a navegação silenciosamente
      } finally {
        setLoadingNavigation(false);
      }
    },
    [loadingNavigation, router, showTmdbId],
  );

  const goToPrev = useCallback(() => {
    if (!hasPrev) return;
    if (episode.episodeNumber > 1) {
      navigateTo(episode.seasonNumber, episode.episodeNumber - 1);
    } else if (episode.seasonNumber > 1) {
      // Vai para o último episódio da temporada anterior.
      // Como não conhecemos o total, buscamos o episódio 1 da temporada anterior
      // como fallback seguro — o usuário pode navegar adiante a partir daí.
      // Episódio 1 sempre existe se a temporada existe.
      navigateTo(episode.seasonNumber - 1, 1);
    }
  }, [
    episode.episodeNumber,
    episode.seasonNumber,
    hasPrev,
    navigateTo,
  ]);

  const goToNext = useCallback(() => {
    if (episode.episodeNumber < episode.totalEpisodesInSeason) {
      navigateTo(episode.seasonNumber, episode.episodeNumber + 1);
    } else {
      navigateTo(episode.seasonNumber + 1, 1);
    }
  }, [
    episode.episodeNumber,
    episode.seasonNumber,
    episode.totalEpisodesInSeason,
    navigateTo,
  ]);

  // ---- Navegação por teclado ----
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') goToPrev();
      if (e.key === 'ArrowRight') goToNext();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToPrev, goToNext]);

  // ---- Swipe horizontal (mobile) ----
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const swipeHandled = useRef(false);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    swipeHandled.current = false;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || touchStartY.current === null) return;
    if (swipeHandled.current) return;

    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;

    // Só dispara se o movimento horizontal for dominante e significativo
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

    swipeHandled.current = true;

    if (dx < 0) {
      goToNext();
    } else {
      goToPrev();
    }

    touchStartX.current = null;
    touchStartY.current = null;
  }

  // ---- Marcar como assistido ----

  async function handleToggleWatched() {
    if (watchStatus.watched) {
      setShowWatchedModal(true);
      return;
    }
    await markWatched();
  }

  async function markWatched() {
    // Optimistic update
    const now = new Date().toISOString();
    setWatchStatus({ watched: true, rewatchCount: 0, watchedAt: now });

    try {
      const result = await api.post<{ watched: boolean; rewatchCount: number }>(
        '/watch/episodes/toggle',
        { episodeId: episode.id },
      );
      if (!result.watched) {
        setWatchStatus({ watched: false, rewatchCount: 0, watchedAt: null });
      }
    } catch {
      // Reverte em caso de erro
      setWatchStatus({ watched: false, rewatchCount: 0, watchedAt: null });
    }
  }

  async function handleUnwatch() {
    setShowWatchedModal(false);
    setWatchStatus({ watched: false, rewatchCount: 0, watchedAt: null });

    try {
      await api.delete(`/watch/episodes/${episode.id}`);
    } catch {
      // Reverte
      setWatchStatus(watchStatus);
    }
  }

  async function handleRewatch() {
    setShowWatchedModal(false);
    const newCount = watchStatus.rewatchCount + 1;
    const now = new Date().toISOString();
    setWatchStatus((prev) => ({ ...prev, rewatchCount: newCount, watchedAt: now }));

    try {
      const result = await api.post<{ watched: boolean; rewatchCount: number }>(
        '/watch/episodes/rewatch',
        { episodeId: episode.id },
      );
      setWatchStatus((prev) => ({
        ...prev,
        rewatchCount: result.rewatchCount,
      }));
    } catch {
      setWatchStatus(watchStatus);
    }
  }

  async function handleRewatchDecrement() {
    setShowWatchedModal(false);
    const newCount = Math.max(0, watchStatus.rewatchCount - 1);
    setWatchStatus((prev) => ({ ...prev, rewatchCount: newCount }));

    try {
      const result = await api.post<{ watched: boolean; rewatchCount: number }>(
        '/watch/episodes/rewatch-decrement',
        { episodeId: episode.id },
      );
      setWatchStatus((prev) => ({
        ...prev,
        rewatchCount: result.rewatchCount,
      }));
    } catch {
      setWatchStatus(watchStatus);
    }
  }

  // ---- Dados de exibição ----
  const stillUrl = tmdbImage(episode.stillPath, 'w780');
  const airDateFormatted = formatAirDate(episode.airDate);
  const watchedAtFormatted = formatWatchedAt(watchStatus.watchedAt);
  const ratingDisplay = episode.voteAverage > 0 ? formatRating(episode.voteAverage) : null;
  const vezes = watchStatus.rewatchCount + 1;

  return (
    <>
      {showWatchedModal && (
        <WatchedEpisodeModal
          rewatchCount={watchStatus.rewatchCount}
          onUnwatch={handleUnwatch}
          onRewatch={handleRewatch}
          onRewatchDecrement={handleRewatchDecrement}
          onCancel={() => setShowWatchedModal(false)}
        />
      )}

      <div
        className={styles.container}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Indicador de carregamento de navegação */}
        {loadingNavigation && (
          <div className={styles.navigationOverlay} aria-hidden="true" />
        )}

        {/* Imagem de destaque */}
        <div className={styles.stillWrapper}>
          {stillUrl ? (
            <Image
              src={stillUrl}
              alt={episode.name}
              fill
              className={styles.stillImage}
              sizes="(max-width: 480px) 100vw, (max-width: 1024px) 100vw, 780px"
              priority
            />
          ) : (
            <div className={styles.stillPlaceholder}>
              <span className={styles.stillPlaceholderText}>
                Imagem indisponível
              </span>
            </div>
          )}
          <div className={styles.stillOverlay} aria-hidden="true" />

          {/* Botões de navegação sobre a imagem (desktop) */}
          <button
            className={`${styles.navButton} ${styles.navButtonPrev} ${!hasPrev ? styles.navButtonDisabled : ''}`}
            onClick={goToPrev}
            disabled={!hasPrev || loadingNavigation}
            aria-label="Episódio anterior"
          >
            <IconChevronLeft width={24} height={24} />
          </button>

          <button
            className={`${styles.navButton} ${styles.navButtonNext}`}
            onClick={goToNext}
            disabled={loadingNavigation}
            aria-label="Próximo episódio"
          >
            <IconChevronRight width={24} height={24} />
          </button>
        </div>

        {/* Conteúdo */}
        <div className={styles.content}>
          {/* Cabeçalho */}
          <header className={styles.header}>
            <p className={styles.showName}>{episode.showName}</p>
            <p className={styles.seasonLabel}>
              {episode.seasonName} &middot; Episódio {String(episode.episodeNumber).padStart(2, '0')}
            </p>
            <h1 className={styles.episodeTitle}>{episode.name}</h1>

            {/* Meta: data, duração, nota */}
            <div className={styles.metaRow}>
              {airDateFormatted && (
                <span className={styles.metaItem}>{airDateFormatted}</span>
              )}
              {episode.runtime && (
                <span className={styles.metaItem}>
                  <IconClock width={13} height={13} aria-hidden="true" />
                  {episode.runtime} min
                </span>
              )}
              {ratingDisplay && (
                <span className={styles.metaItem}>
                  <IconStar width={13} height={13} aria-hidden="true" />
                  {ratingDisplay}/5
                  {episode.voteCount > 0 && (
                    <span className={styles.voteCount}>
                      ({episode.voteCount.toLocaleString('pt-BR')})
                    </span>
                  )}
                </span>
              )}
            </div>
          </header>

          {/* Botão de marcar assistido */}
          <div className={styles.watchedSection}>
            <div className={styles.watchedRow}>
              <button
                className={`${styles.checkCircle} ${watchStatus.watched ? styles.checkCircleWatched : ''}`}
                onClick={handleToggleWatched}
                disabled={loadingStatus}
                aria-label={
                  watchStatus.watched
                    ? 'Episódio assistido — clique para ver opções'
                    : 'Marcar episódio como assistido'
                }
              >
                {watchStatus.watched && watchStatus.rewatchCount > 0 ? (
                  <span className={styles.rewatchLabel}>{vezes}x</span>
                ) : (
                  <IconCheck width={16} height={16} />
                )}
              </button>

              <span className={styles.watchedLabel}>
                {watchStatus.watched
                  ? watchStatus.rewatchCount > 0
                    ? `Assistido ${vezes}x`
                    : 'Assistido'
                  : 'Marcar como assistido'}
              </span>
            </div>

            {watchStatus.watched && watchedAtFormatted && (
              <p className={styles.watchedAt}>
                Assistido em {watchedAtFormatted}
              </p>
            )}
          </div>

          {/* Sinopse */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Sinopse</h2>
            {episode.overview ? (
              <p className={styles.overview}>{episode.overview}</p>
            ) : (
              <p className={styles.emptyText}>Sinopse não disponível.</p>
            )}
          </section>

          {/* Elenco e equipe técnica */}
          {(episode.guestStars.length > 0 || episode.crew.length > 0) && (
            <section className={styles.section}>
              <button
                className={styles.accordionHeader}
                onClick={() => setCastOpen((v) => !v)}
                aria-expanded={castOpen}
              >
                <h2 className={styles.sectionTitle}>Elenco</h2>
                <IconChevronDown
                  width={16}
                  height={16}
                  className={`${styles.accordionIcon} ${castOpen ? styles.accordionIconOpen : ''}`}
                  aria-hidden="true"
                />
              </button>
              {castOpen && (
                <>
                  {episode.guestStars.length > 0 && (
                    <ul className={styles.castList} role="list">
                      {episode.guestStars.map((star) => {
                        const profileUrl = tmdbImage(star.profilePath, 'w92');
                        return (
                          <li key={star.id} className={styles.castItem}>
                            <div className={styles.castAvatar}>
                              {profileUrl ? (
                                <Image
                                  src={profileUrl}
                                  alt={star.name}
                                  width={44}
                                  height={44}
                                  className={styles.castAvatarImage}
                                />
                              ) : (
                                <IconUser
                                  width={22}
                                  height={22}
                                  style={{ color: 'var(--color-text-muted)' }}
                                />
                              )}
                            </div>
                            <div className={styles.castInfo}>
                              <span className={styles.castName}>{star.name}</span>
                              {star.character && (
                                <span className={styles.castCharacter}>
                                  {star.character}
                                </span>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {episode.crew.length > 0 && (
                    <>
                      {episode.guestStars.length > 0 && (
                        <p className={styles.crewSubtitle}>Equipe técnica</p>
                      )}
                      <ul className={styles.crewList} role="list">
                        {episode.crew.map((member) => (
                          <li key={`${member.id}-${member.job}`} className={styles.crewItem}>
                            <span className={styles.crewJob}>{member.job}</span>
                            <span className={styles.crewName}>{member.name}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </>
              )}
            </section>
          )}

          {/* Navegação inferior */}
          <nav className={styles.navBar} aria-label="Navegação entre episódios">
            <button
              className={`${styles.navBarButton} ${!hasPrev ? styles.navBarButtonDisabled : ''}`}
              onClick={goToPrev}
              disabled={!hasPrev || loadingNavigation}
              aria-label="Episódio anterior"
            >
              <IconChevronLeft width={18} height={18} />
              <span>Anterior</span>
            </button>

            <span className={styles.navBarLabel} aria-live="polite">
              T{String(episode.seasonNumber).padStart(2, '0')} &middot; E{String(episode.episodeNumber).padStart(2, '0')}
            </span>

            <button
              className={`${styles.navBarButton} ${styles.navBarButtonRight}`}
              onClick={goToNext}
              disabled={loadingNavigation}
              aria-label="Próximo episódio"
            >
              <span>Próximo</span>
              <IconChevronRight width={18} height={18} />
            </button>
          </nav>
        </div>
      </div>
    </>
  );
}
