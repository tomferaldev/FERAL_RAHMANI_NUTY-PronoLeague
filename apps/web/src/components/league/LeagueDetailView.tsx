import { useCallback } from 'react';
import { fetchLeague, fetchStandings } from '../../api/leagues';
import { useAuth } from '../../auth/AuthContext';
import { Button } from '../Button';
import { Card } from '../Card';
import { formatPlural } from './plural';
import { InviteCode } from './InviteCode';
import { LeagueMatches } from './LeagueMatches';
import { LoadError } from './LoadError';
import { StandingsView } from './StandingsView';
import { useLoad } from './useLoad';

interface LeagueDetailViewProps {
  leagueId: number;
  onBack: () => void;
}

/** Détail d'une ligue : code d'invitation, classement (podium + liste) et pronostics par match. */
export function LeagueDetailView({ leagueId, onBack }: LeagueDetailViewProps) {
  const { user } = useAuth();
  const currentUserId = user?.id ?? null;
  const loader = useCallback(async () => {
    const [league, standings] = await Promise.all([
      fetchLeague(leagueId),
      fetchStandings(leagueId),
    ]);
    return { league, standings };
  }, [leagueId]);
  const { state, retry } = useLoad(loader);

  return (
    <section className="page">
      <Button variant="ghost" onClick={onBack}>
        ← Mes ligues
      </Button>
      {state.kind === 'loading' && <p role="status">Chargement de la ligue…</p>}
      {state.kind === 'error' && (
        <LoadError message={state.message} onRetry={() => void retry()} />
      )}
      {state.kind === 'ready' && (
        <>
          <h1>
            <span aria-hidden="true">🏆 </span>
            {state.data.league.name}
          </h1>
          <Card>
            <InviteCode code={state.data.league.inviteCode} />
            <p className="field__hint">
              {formatPlural(
                state.data.league.members.length,
                'membre',
                'membres',
              )}
            </p>
          </Card>
          <section className="league-section" aria-label="Classement">
            <h2 className="match-section__title">Classement</h2>
            <StandingsView
              standings={state.data.standings}
              currentUserId={currentUserId}
            />
          </section>
          <section className="league-section" aria-label="Pronostics par match">
            <h2 className="match-section__title">Pronostics par match</h2>
            <LeagueMatches leagueId={leagueId} currentUserId={currentUserId} />
          </section>
        </>
      )}
    </section>
  );
}
