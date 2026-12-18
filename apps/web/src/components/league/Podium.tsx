import { motion } from 'motion/react';
import type { StandingRow } from '../../api/leagues';
import { formatPlural } from './plural';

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
 * viennent du rang renvoyé par l'API (deux joueurs peuvent être 2e) ; le DOM garde l'ordre de l'API (lecture d'écran 1, 2, 3) et CSS (`order`) place
 * la 2e marche à gauche, la 1re au centre.
 * Les mouvements sont coupés par `MotionConfig reducedMotion="user"` du parent.
 */
export function Podium({ rows, currentUserId }: PodiumProps) {
  return (
    <ol className="podium" aria-label="Podium">
      {rows.map((row, position) => {
        const isMe = row.userId === currentUserId;
        return (
          <motion.li
            key={row.userId}
            className={`podium__step podium__step--${row.rank} podium__slot--${position + 1}${isMe ? ' is-me' : ''}`}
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
