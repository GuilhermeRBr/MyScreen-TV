'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type React from 'react';
import styles from './EpisodeModal.module.css';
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
import { PaginationDots } from '@/components/PaginationDots/PaginationDots';
import { EpisodeExperience } from '@/components/EpisodeExperience/EpisodeExperience';

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

export interface EpisodeDetail {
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

export interface EpisodeModalProps {
  showTmdbId: string;
  initialEpisode: EpisodeDetail;
  /** Chamado ao fechar o modal */
  onClose: () => void;
  /**
   * Chamado quando o status de assistido muda — permite que a página de
   * episódios atualize o estado local sem recarregar.
   */
  onWatchStatusChange?: (episodeId: string, watched: boolean, rewatchCount: number) => void;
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

export function EpisodeModal({
  showTmdbId,
  initialEpisode,
  onClose,
  onWatchStatusChange,
}: EpisodeModalProps) {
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

  const episodeCache = useRef<Map<string, EpisodeDetail>>(new Map());
  const scrollRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);

  function safeClose() {
    if (closingRef.current) return;
    closingRef.current = true;
    onClose();
  }

  // Popula cache com o episódio inicial
  useEffect(() => {
    const key = `${initialEpisode.seasonNumber}-${initialEpisode.episodeNumber}`;
    episodeCache.current.set(key, initialEpisode);
  }, [initialEpisode]);

  // Bloqueia scroll do body enquanto o modal está aberto
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const body = document.body;
    const prev = body.style.overflow;
    body.style.overflow = 'hidden';
    return () => {
      body.style.overflow = prev;
    };
  }, []);

  // Carrega o status de assistido sempre que o episódio muda
  useEffect(() => {
    let cancelled = false;
    setLoadingStatus(true);

    api
      .get<WatchStatus>(`/watch/episodes/${episode.id}/status`)
      .then((status) => {
        if (!cancelled) setWatchStatus(status);
      })
      .catch(() => {
        // Silencioso — usuário não autenticado
      })
      .finally(() => {
        if (!cancelled) setLoadingStatus(false);
      });

    return () => {
      cancelled = true;
    };
  }, [episode.id]);

  // Volta ao topo do conteúdo ao navegar e fecha o acordeão de elenco
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    setCastOpen(false);
  }, [episode.id]);

  // ---- Fechar com Esc ----
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') safeClose();
      if (e.key === 'ArrowLeft') goToPrev();
      if (e.key === 'ArrowRight') goToNext();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode.episodeNumber, episode.seasonNumber, episode.totalEpisodesInSeason]);

  // ---- Navegação ----

  const hasPrev = episode.episodeNumber > 1 || episode.seasonNumber > 1;

  const navigateTo = useCallback(
    async (seasonNumber: number, episodeNumber: number) => {
      if (loadingNavigation) return;

      const key = `${seasonNumber}-${episodeNumber}`;
      const cached = episodeCache.current.get(key);

      if (cached) {
        setEpisode(cached);
        return;
      }

      setLoadingNavigation(true);
      try {
        const detail = await api.get<EpisodeDetail>(
          `/shows/${showTmdbId}/seasons/${seasonNumber}/episodes/${episodeNumber}`,
        );
        episodeCache.current.set(key, detail);
        setEpisode(detail);
      } catch {
        // Episódio não existe (fim da série) — ignora silenciosamente
      } finally {
        setLoadingNavigation(false);
      }
    },
    [loadingNavigation, showTmdbId],
  );

  /**
   * Navega para o último episódio de uma temporada.
   * Busca o ep 1 para obter totalEpisodesInSeason, depois vai para o último.
   * Se o ep 1 já estiver em cache, não faz requisição extra.
   */
  const navigateToLastEpisodeOfSeason = useCallback(
    async (seasonNumber: number) => {
      if (loadingNavigation) return;

      // Tenta obter totalEpisodesInSeason do cache (qualquer ep da temporada serve)
      const cachedEp1Key = `${seasonNumber}-1`;
      const cached = episodeCache.current.get(cachedEp1Key);

      if (cached) {
        navigateTo(seasonNumber, cached.totalEpisodesInSeason);
        return;
      }

      // Busca o ep 1 para descobrir quantos eps tem a temporada
      setLoadingNavigation(true);
      try {
        const detail = await api.get<EpisodeDetail>(
          `/shows/${showTmdbId}/seasons/${seasonNumber}/episodes/1`,
        );
        episodeCache.current.set(cachedEp1Key, detail);
        // Agora vai direto para o último
        navigateTo(seasonNumber, detail.totalEpisodesInSeason);
      } catch {
        // Fallback: vai para o ep 1 se não conseguir descobrir o total
        navigateTo(seasonNumber, 1);
      } finally {
        setLoadingNavigation(false);
      }
    },
    [loadingNavigation, showTmdbId, navigateTo],
  );

  function goToPrev() {
    if (!hasPrev) return;
    if (episode.episodeNumber > 1) {
      navigateTo(episode.seasonNumber, episode.episodeNumber - 1);
    } else if (episode.seasonNumber > 1) {
      navigateToLastEpisodeOfSeason(episode.seasonNumber - 1);
    }
  }

  function goToNext() {
    if (episode.episodeNumber < episode.totalEpisodesInSeason) {
      navigateTo(episode.seasonNumber, episode.episodeNumber + 1);
    } else {
      navigateTo(episode.seasonNumber + 1, 1);
    }
  }

  // ---- Swipe horizontal ----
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

    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

    swipeHandled.current = true;
    if (dx < 0) goToNext();
    else goToPrev();

    touchStartX.current = null;
    touchStartY.current = null;
  }

  // ---- Marcar como assistido ----

  function handleToggleWatched() {
    if (watchStatus.watched) {
      setShowWatchedModal(true);
      return;
    }
    markWatched();
  }

  async function markWatched() {
    const now = new Date().toISOString();
    const next = { watched: true, rewatchCount: 0, watchedAt: now };
    setWatchStatus(next);
    onWatchStatusChange?.(episode.id, true, 0);

    try {
      const result = await api.post<{ watched: boolean; rewatchCount: number }>(
        '/watch/episodes/toggle',
        { episodeId: episode.id },
      );
      if (!result.watched) {
        setWatchStatus({ watched: false, rewatchCount: 0, watchedAt: null });
        onWatchStatusChange?.(episode.id, false, 0);
      }
    } catch {
      setWatchStatus({ watched: false, rewatchCount: 0, watchedAt: null });
      onWatchStatusChange?.(episode.id, false, 0);
    }
  }

  async function handleUnwatch() {
    setShowWatchedModal(false);
    setWatchStatus({ watched: false, rewatchCount: 0, watchedAt: null });
    onWatchStatusChange?.(episode.id, false, 0);

    try {
      await api.delete(`/watch/episodes/${episode.id}`);
    } catch {
      setWatchStatus(watchStatus);
      onWatchStatusChange?.(episode.id, true, watchStatus.rewatchCount);
    }
  }

  async function handleRewatch() {
    setShowWatchedModal(false);
    const newCount = watchStatus.rewatchCount + 1;
    const now = new Date().toISOString();
    setWatchStatus((prev) => ({ ...prev, rewatchCount: newCount, watchedAt: now }));
    onWatchStatusChange?.(episode.id, true, newCount);

    try {
      const result = await api.post<{ watched: boolean; rewatchCount: number }>(
        '/watch/episodes/rewatch',
        { episodeId: episode.id },
      );
      setWatchStatus((prev) => ({ ...prev, rewatchCount: result.rewatchCount }));
      onWatchStatusChange?.(episode.id, true, result.rewatchCount);
    } catch {
      setWatchStatus(watchStatus);
      onWatchStatusChange?.(episode.id, true, watchStatus.rewatchCount);
    }
  }

  async function handleRewatchDecrement() {
    setShowWatchedModal(false);
    const newCount = Math.max(0, watchStatus.rewatchCount - 1);
    setWatchStatus((prev) => ({ ...prev, rewatchCount: newCount }));
    onWatchStatusChange?.(episode.id, true, newCount);

    try {
      const result = await api.post<{ watched: boolean; rewatchCount: number }>(
        '/watch/episodes/rewatch-decrement',
        { episodeId: episode.id },
      );
      setWatchStatus((prev) => ({ ...prev, rewatchCount: result.rewatchCount }));
      onWatchStatusChange?.(episode.id, true, result.rewatchCount);
    } catch {
      setWatchStatus(watchStatus);
      onWatchStatusChange?.(episode.id, true, watchStatus.rewatchCount);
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
        className={styles.overlay}
        role="dialog"
        aria-modal="true"
        aria-label={`Detalhes: ${episode.name}`}
        onClick={safeClose}
      >
        {/* Painel principal com scroll */}
        <div
          className={styles.panel}
          ref={scrollRef}
          onClick={(e) => e.stopPropagation()}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Dots de navegação — janela deslizante estilo Instagram */}
          {episode.totalEpisodesInSeason > 1 && (
            <div className={styles.dotsRow}>
              <PaginationDots
                total={episode.totalEpisodesInSeason}
                current={episode.episodeNumber - 1}
              />
            </div>
          )}

          {/* Imagem de destaque + botão de check sobreposto */}
          <div className={styles.stillContainer}>
            <div className={styles.stillWrapper}>
              {stillUrl ? (
                <Image
                  src={stillUrl}
                  alt={episode.name}
                  fill
                  className={styles.stillImage}
                  sizes="(max-width: 480px) 100vw, 780px"
                  priority
                />
              ) : (
                <div className={styles.stillPlaceholder}>
                  <span className={styles.stillPlaceholderText}>Imagem indisponível</span>
                </div>
              )}
              <div className={styles.stillOverlay} aria-hidden="true" />

              {/* Barra superior: fechar + código do episódio */}
              <div className={styles.topBar}>
                <button
                  className={styles.closeButton}
                  onClick={safeClose}
                  aria-label="Fechar"
                >
                  <IconChevronLeft width={22} height={22} />
                </button>
                <span className={styles.episodeCode}>
                  T{String(episode.seasonNumber).padStart(2, '0')} | E{String(episode.episodeNumber).padStart(2, '0')}
                </span>
                <div className={styles.topBarSpacer} aria-hidden="true" />
              </div>

              {/* Navegação anterior/próximo sobre a imagem (desktop) */}
              <button
                className={`${styles.navButton} ${styles.navButtonPrev} ${!hasPrev ? styles.navButtonDisabled : ''}`}
                onClick={goToPrev}
                disabled={!hasPrev || loadingNavigation}
                aria-label="Episódio anterior"
              >
              <IconChevronLeft width={22} height={22} />
            </button>
            <button
              className={`${styles.navButton} ${styles.navButtonNext}`}
              onClick={goToNext}
              disabled={loadingNavigation}
              aria-label="Próximo episódio"
            >
              <IconChevronRight width={22} height={22} />
            </button>

            {loadingNavigation && (
              <div className={styles.loadingBar} aria-hidden="true" />
            )}
            </div>

            {/* Check sobreposto no canto inferior direito — fora do stillWrapper para não ser cortado */}
            <button
              className={`${styles.checkOverlay} ${watchStatus.watched ? styles.checkOverlayWatched : ''}`}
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
                <IconCheck width={18} height={18} />
              )}
            </button>
          </div>

          {/* Conteúdo textual */}
          <div className={styles.content}>
            {/* Cabeçalho */}
            <header className={styles.header}>
              <p className={styles.seasonLabel}>{episode.seasonName}</p>
              <h1 className={styles.episodeTitle}>{episode.name}</h1>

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
                {watchStatus.watched && watchedAtFormatted && (
                  <span className={styles.watchedAt}>
                    <Image src="/icons/watched-eye.svg" alt="" width={20} height={20} unoptimized />
                    <span>{watchedAtFormatted}</span>
                  </span>
                )}
              </div>

            </header>

            {watchStatus.watched && (
              <EpisodeExperience episodeTmdbId={episode.tmdbId} showTmdbId={episode.showTmdbId} />
            )}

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
                                  <span className={styles.castCharacter}>{star.character}</span>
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
          </div>
        </div>
      </div>
    </>
  );
}
