import { useCallback, useState } from 'react';
import { fetchMatches } from '../../api/matches';
import type { MatchView } from '../../api/matches';
import { Button } from '../Button';
import { Card } from '../Card';
import { formatKickoff } from '../match/format';
import { LoadError } from './LoadError';
import { MatchPredictionsPanel } from './MatchPredictionsPanel';
import { useLoad } from './useLoad';

interface LeagueMatchesProps {
  leagueId: number;
  currentUserId: number | null;
}

/** Liste des matchs ; un bouton ouvre les pronostics des membres pour le match choisi. */
export function LeagueMatches({ leagueId, currentUserId }: LeagueMatchesProps) {
  const loader = useCallback(() => fetchMatches(), []);
  const { state, retry } = useLoad(loader);
  const [openMatchId, setOpenMatchId] = useState<number | null>(null);

  if (state.kind === 'loading') {
    return <p role="status">Chargement des matchs…</p>;
  }
  if (state.kind === 'error') {
    return <LoadError message={state.message} onRetry={() => void retry()} />;
  }
  if (state.data.length === 0) {
    return <Card>Aucun match pour le moment.</Card>;
  }
  return (
    <ul className="match-list">
      {state.data.map((match: MatchView) => {
        const isOpen = openMatchId === match.id;
        const panelId = `league-match-${match.id}`;
        return (
          <li key={match.id}>
            <Card className="league-match">
              <div className="league-match__head">
                <div>
                  <h3 className="league-match__teams">
                    {match.homeTeam} – {match.awayTeam}
                  </h3>
                  <p className="match-card__kickoff">
                    {formatKickoff(match.kickoffAt)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  aria-label={`${isOpen ? 'Masquer' : 'Voir'} les pronostics de ${match.homeTeam} – ${match.awayTeam}`}
                  onClick={() => setOpenMatchId(isOpen ? null : match.id)}
                >
                  {isOpen ? 'Masquer' : 'Pronostics'}
                </Button>
              </div>
              <div id={panelId}>
                {isOpen && (
                  <MatchPredictionsPanel
                    leagueId={leagueId}
                    matchId={match.id}
                    currentUserId={currentUserId}
                  />
                )}
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
