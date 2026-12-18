import { useState } from 'react';
import { ApiError } from '../../api/client';
import { savePrediction } from '../../api/matches';
import type { MatchView, Score } from '../../api/matches';
import { Card } from '../Card';
import { ErrorMessage } from '../ErrorMessage';
import { Countdown, FinishedMatch, LockedMatch } from './MatchStatusBadges';
import { PredictionForm } from './PredictionForm';
import { formatKickoff } from './format';
import { useTimeUntil } from './useTimeUntil';

const HTTP_FORBIDDEN = 403;
const UNEXPECTED_ERROR_MESSAGE =
  "Une erreur inattendue est survenue, ton prono n'a pas été enregistré.";

interface MatchCardProps {
  match: MatchView;
  /** Remplace le match dans la liste par la vue renvoyée par l'API. */
  onSaved: (match: MatchView) => void;
  /** Appelé quand le compte à rebours atteint 0 : la liste est relue depuis l'API. */
  onExpired: () => void;
}

/**
 * Carte d'un match. Le verrouillage au compte à rebours n'est qu'un confort :
 * l'API refuse elle-même tout pronostic à partir du coup d'envoi (403, R4).
 */
export function MatchCard({ match, onSaved, onExpired }: MatchCardProps) {
  const remainingMs = useTimeUntil(match.kickoffAt, onExpired);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refusedByApi, setRefusedByApi] = useState(false);
  const [goalCount, setGoalCount] = useState(0);
  const isOpen =
    match.status === 'upcoming' && remainingMs > 0 && !refusedByApi;

  async function handleSubmit(score: Score) {
    setSaving(true);
    setError(null);
    try {
      onSaved(await savePrediction(match.id, score));
      setGoalCount((count) => count + 1);
    } catch (caught) {
      if (!(caught instanceof ApiError)) {
        setError(UNEXPECTED_ERROR_MESSAGE);
        return;
      }
      setError(caught.message);
      if (caught.status === HTTP_FORBIDDEN) setRefusedByApi(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card
      className={`match-card match-card--${isOpen ? 'open' : match.status}`}
    >
      <h3 className="match-card__teams">
        {match.homeTeam} <span className="match-card__vs">vs</span>{' '}
        {match.awayTeam}
      </h3>
      <p className="match-card__kickoff">
        <time dateTime={match.kickoffAt}>{formatKickoff(match.kickoffAt)}</time>
      </p>
      {match.status === 'finished' && <FinishedMatch match={match} />}
      {match.status !== 'finished' && !isOpen && <LockedMatch match={match} />}
      {isOpen && (
        <>
          <Countdown remainingMs={remainingMs} />
          <PredictionForm
            match={match}
            saving={saving}
            goalCount={goalCount}
            onSubmit={handleSubmit}
          />
        </>
      )}
      <ErrorMessage message={error} />
    </Card>
  );
}
