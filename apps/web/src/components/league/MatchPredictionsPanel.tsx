import { useCallback } from 'react';
import { fetchMatchPredictions } from '../../api/leagues';
import type { MatchPredictions } from '../../api/leagues';
import { formatScore } from '../match/format';
import { formatPlural } from './plural';
import { LoadError } from './LoadError';
import { useLoad } from './useLoad';

const HIDDEN_MESSAGE = "🔒 Pronostics des autres cachés jusqu'au coup d'envoi";
const NO_PREDICTION_MESSAGE = 'Aucun pronostic pour ce match.';

interface PredictionsListProps {
  data: MatchPredictions;
  currentUserId: number | null;
}

function PredictionsList({ data, currentUserId }: PredictionsListProps) {
  return (
    <>
      {!data.revealed && (
        <p className="predictions__hidden">{HIDDEN_MESSAGE}</p>
      )}
      {data.result && (
        <p className="predictions__result">
          Résultat : <strong>{formatScore(data.result)}</strong>
        </p>
      )}
      {data.predictions.length === 0 ? (
        <p className="field__hint">{NO_PREDICTION_MESSAGE}</p>
      ) : (
        <ul className="predictions__list">
          {data.predictions.map((prediction) => (
            <li
              key={prediction.userId}
              className={
                prediction.userId === currentUserId ? 'is-me' : undefined
              }
            >
              <span>
                {prediction.username}
                {prediction.userId === currentUserId && ' (toi)'}
              </span>
              <strong>{formatScore(prediction)}</strong>
              {prediction.points !== null && (
                <span className="predictions__points">
                  +{formatPlural(prediction.points, 'pt', 'pts')}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

interface MatchPredictionsPanelProps {
  leagueId: number;
  matchId: number;
  currentUserId: number | null;
}

/** Pronostics d'un match dans une ligue : tout ce qui est affiché (visibilité, points) vient de l'API. */
export function MatchPredictionsPanel({
  leagueId,
  matchId,
  currentUserId,
}: MatchPredictionsPanelProps) {
  const loader = useCallback(
    () => fetchMatchPredictions(leagueId, matchId),
    [leagueId, matchId],
  );
  const { state, retry } = useLoad(loader);

  if (state.kind === 'loading') {
    return <p role="status">Chargement des pronostics…</p>;
  }
  if (state.kind === 'error') {
    return <LoadError message={state.message} onRetry={() => void retry()} />;
  }
  return <PredictionsList data={state.data} currentUserId={currentUserId} />;
}
