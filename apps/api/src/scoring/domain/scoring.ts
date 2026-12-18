// Calcul des points (règles R1-R3). Fonctions pures : pas de Nest, pas de Prisma, pas de date.

export const EXACT_SCORE = 3;
export const GOOD_OUTCOME = 1;
export const WRONG_OUTCOME = 0;

export const POINTS = {
  exact: EXACT_SCORE,
  goodOutcome: GOOD_OUTCOME,
  wrongOutcome: WRONG_OUTCOME,
} as const;

export type Score = { homeScore: number; awayScore: number };

export const HOME_WIN = 1;
export const DRAW = 0;
export const AWAY_WIN = -1;

export type Outcome = typeof HOME_WIN | typeof DRAW | typeof AWAY_WIN;

export function outcomeOf(score: Score): Outcome {
  if (score.homeScore > score.awayScore) {
    return HOME_WIN;
  }
  if (score.homeScore < score.awayScore) {
    return AWAY_WIN;
  }
  return DRAW;
}

export function isExactScore(prediction: Score, result: Score): boolean {
  return prediction.homeScore === result.homeScore && prediction.awayScore === result.awayScore;
}

export function computePoints(prediction: Score, result: Score): number {
  if (isExactScore(prediction, result)) {
    return EXACT_SCORE;
  }
  if (outcomeOf(prediction) === outcomeOf(result)) {
    return GOOD_OUTCOME;
  }
  return WRONG_OUTCOME;
}
