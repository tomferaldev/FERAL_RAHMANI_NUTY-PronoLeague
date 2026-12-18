// Visibilité des pronostics (R7) et points associés. Fonctions pures : pas de Nest, pas de Prisma, pas de date.
import { isBeforeKickoff } from '../../matches/domain/match-status.js';
import { computePoints, type Score } from '../../scoring/domain/scoring.js';

/** R7 : les pronostics des autres sont visibles à partir du coup d'envoi (instant exact inclus). */
export function arePredictionsRevealed(now: Date, kickoffAt: Date): boolean {
  return !isBeforeKickoff(now, kickoffAt);
}

export interface PredictionWithPoints extends Score {
  points: number | null;
}

/** Ajoute les points (R1-R3) si le résultat est saisi, `null` sinon. */
export function withPoints(
  prediction: Score,
  result: Score | null,
): PredictionWithPoints {
  return {
    homeScore: prediction.homeScore,
    awayScore: prediction.awayScore,
    points: result ? computePoints(prediction, result) : null,
  };
}
