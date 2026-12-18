import { motion } from 'motion/react';
import type { StandingRow } from '../../api/leagues';
import { formatPlural } from './plural';

/** Ordre d'affichage d'un podium : 2e, 1er, 3e (indices dans le classement renvoyé par l'API). */
const PODIUM_DISPLAY_ORDER = [1, 0, 2];
const PODIUM_MEDALS = ['🥇', '🥈', '🥉'];
const STEP_DELAY_SECONDS = 0.25;
const STEP_DURATION_SECONDS = 0.6;

interface PodiumProps {
  /** Les trois premières lignes du classement, dans l'ordre de l'API. */
  rows: StandingRow[];
  currentUserId: number | null;
}

/**
 * Podium animé : les marches montent l'une après l'autre. Rang, médaille et hauteur de marche
 * viennent du rang renvoyé par l'API (deux joueurs peuvent être 2e) ; la place sur l'estrade suit l'ordre reçu.
 * Les mouvements sont coupés par `MotionConfig reducedMotion="user"` du parent.
 */
export function Podium({ rows, currentUserId }: PodiumProps) {
  return (
    <ol className="podium" aria-label="Podium">
      {PODIUM_DISPLAY_ORDER.map((position) => {
        const row = rows[position];
        if (!row) return null;
        const isMe = row.userId === currentUserId;
        return (
          <motion.li
            key={row.userId}
            className={`podium__step podium__step--${row.rank}${isMe ? ' is-me' : ''}`}
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: STEP_DURATION_SECONDS,
              delay: (rows.length - 1 - position) * STEP_DELAY_SECONDS,
              type: 'spring',
              bounce: 0.35,
            }}
          >
            <span className="podium__medal" aria-hidden="true">
              {PODIUM_MEDALS[row.rank - 1]}
            </span>
            <span className="podium__name">
              {row.username}
              {isMe && <span className="podium__me"> (toi)</span>}
            </span>
            <span className="podium__points">
              {formatPlural(row.points, 'pt', 'pts')}
            </span>
            <span className="podium__exact">
              {formatPlural(row.exactScores, 'score exact', 'scores exacts')}
            </span>
            <span className="podium__block">
              <span className="visually-hidden">Rang </span>
              {row.rank}
            </span>
          </motion.li>
        );
      })}
    </ol>
  );
}
