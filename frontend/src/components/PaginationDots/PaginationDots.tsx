'use client';

/**
 * PaginationDots — estilo Instagram com janela persistente.
 *
 * winStart é estado interno. Muda apenas quando o ativo atinge as bordas
 * gatilho (pos ANCHOR_R ao avançar, pos ANCHOR_L ao recuar).
 * Fora isso, o ativo percorre livremente as posições da janela.
 */

import { useEffect, useRef, useState } from 'react';
import styles from './PaginationDots.module.css';

interface PaginationDotsProps {
  total: number;
  current: number; // 0-based
}

const MAX_VISIBLE = 6;
const ANCHOR_L    = 1; // ativo chega aqui → janela recua 1
const ANCHOR_R    = MAX_VISIBLE - 2; // 4 → janela avança 1

export function PaginationDots({ total, current }: PaginationDotsProps) {
  const [winStart, setWinStart] = useState(() => {
    // Inicializa a janela de forma que o ativo apareça na posição correta
    if (total <= MAX_VISIBLE) return 0;
    const maxStart = total - MAX_VISIBLE;
    // Coloca ativo em ANCHOR_R se possível, senão em 0
    return Math.max(0, Math.min(current - ANCHOR_R, maxStart));
  });

  const prevCurrentRef = useRef(current);

  useEffect(() => {
    if (total <= MAX_VISIBLE) {
      setWinStart(0);
      return;
    }

    const maxStart  = total - MAX_VISIBLE;
    const prev      = prevCurrentRef.current;
    const goingRight = current > prev;
    const goingLeft  = current < prev;

    setWinStart((ws) => {
      const posInWindow = current - ws;

      if (goingRight) {
        // Ativo ultrapassou ANCHOR_R → desliza janela para a direita
        if (posInWindow > ANCHOR_R) {
          return Math.min(ws + (posInWindow - ANCHOR_R), maxStart);
        }
      }

      if (goingLeft) {
        // Ativo ficou antes de ANCHOR_L → desliza janela para a esquerda
        if (posInWindow < ANCHOR_L) {
          return Math.max(ws - (ANCHOR_L - posInWindow), 0);
        }
      }

      return ws;
    });

    prevCurrentRef.current = current;
  }, [current, total]);

  if (total <= 1) return null;

  const count  = Math.min(total, MAX_VISIBLE);
  const maxStart = total - MAX_VISIBLE;
  // Garante que winStart nunca ultrapasse os limites
  const safeWinStart = Math.max(0, Math.min(winStart, Math.max(0, maxStart)));

  const hasMoreLeft  = safeWinStart > 0;
  const hasMoreRight = safeWinStart + count < total;

  return (
    <div className={styles.track} aria-hidden="true">
      <div className={styles.row}>
        {Array.from({ length: count }, (_, pos) => {
          const idx      = safeWinStart + pos;
          const isActive = idx === current;

          let role = 'normal';
          if (isActive) {
            role = 'active';
          } else if (pos === 0 && hasMoreLeft) {
            role = 'edge';
          } else if (pos === 1 && hasMoreLeft) {
            role = 'second-edge';
          } else if (pos === count - 1 && hasMoreRight) {
            role = 'edge';
          } else if (pos === count - 2 && hasMoreRight) {
            role = 'second-edge';
          }

          return (
            <span
              key={idx}
              className={`${styles.dot} ${styles[`dot--${role}`]}`}
            />
          );
        })}
      </div>
    </div>
  );
}
