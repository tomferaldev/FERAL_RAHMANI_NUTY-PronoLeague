import { MotionConfig } from 'motion/react';
import type { StandingRow } from '../../api/leagues';
import { Card } from '../Card';
import { Podium } from './Podium';
import { formatPlural } from './plural';

const PODIUM_SIZE = 3;

interface StandingsViewProps {
  standings: StandingRow[];
  currentUserId: number | null;
}

/** Podium pour les trois premiers, liste pour les suivants ; le joueur connecté est mis en évidence. */
export function StandingsView({
  standings,
  currentUserId,
}: StandingsViewProps) {
  if (standings.length === 0) {
    return <Card>Aucun membre dans cette ligue pour le moment.</Card>;
  }
  const rest = standings.slice(PODIUM_SIZE);
  return (
    // reducedMotion="user" : mouvements coupés si le système demande de réduire les animations.
    <MotionConfig reducedMotion="user">
      <Podium
        rows={standings.slice(0, PODIUM_SIZE)}
        currentUserId={currentUserId}
      />
      {rest.length > 0 && (
        <ol className="standings-list" aria-label="Suite du classement">
          {rest.map((row) => (
            <li
              key={row.userId}
              className={`standings-list__row${row.userId === currentUserId ? ' is-me' : ''}`}
              aria-current={row.userId === currentUserId ? 'true' : undefined}
            >
              <span className="standings-list__rank">
                <span className="visually-hidden">Rang </span>
                {row.rank}
              </span>
              <span className="standings-list__name">
                {row.username}
                {row.userId === currentUserId && ' (toi)'}
              </span>
              <span className="standings-list__points">
                {formatPlural(row.points, 'pt', 'pts')}
              </span>
              <span className="standings-list__exact">
                {formatPlural(row.exactScores, 'exact', 'exacts')}
              </span>
            </li>
          ))}
        </ol>
      )}
    </MotionConfig>
  );
}
