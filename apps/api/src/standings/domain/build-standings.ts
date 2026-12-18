// Classement d'une ligue (règle R8). Fonction pure : pas de Nest, pas de Prisma, pas de date.
import {
  computePoints,
  isExactScore,
  type Score,
} from '../../scoring/domain/scoring.js';

export interface StandingsMember {
  userId: number;
  username: string;
}

/** Pronostic d'un joueur sur un match dont le résultat est connu. */
export interface ScoredPrediction {
  userId: number;
  prediction: Score;
  result: Score;
}

export interface StandingsEntry {
  rank: number;
  userId: number;
  username: string;
  points: number;
  exactScores: number;
}

type Tally = Omit<StandingsEntry, 'rank'>;

/**
 * Points décroissants, puis scores exacts décroissants (R8), puis pseudo.
 * Les ex aequo complets (mêmes points et mêmes scores exacts) partagent le même rang.
 * Les pronostics de joueurs absents de `members` sont ignorés.
 */
export function buildStandings(
  members: StandingsMember[],
  scoredPredictions: ScoredPrediction[],
): StandingsEntry[] {
  const tallies = new Map<number, Tally>(
    members.map(({ userId, username }) => [
      userId,
      { userId, username, points: 0, exactScores: 0 },
    ]),
  );
  for (const { userId, prediction, result } of scoredPredictions) {
    const tally = tallies.get(userId);
    if (!tally) continue;
    tally.points += computePoints(prediction, result);
    if (isExactScore(prediction, result)) tally.exactScores += 1;
  }
  const sorted = [...tallies.values()].sort(compareTallies);
  return sorted.map((tally, index) => ({
    rank: rankAt(sorted, index),
    ...tally,
  }));
}

function compareTallies(a: Tally, b: Tally): number {
  return (
    b.points - a.points ||
    b.exactScores - a.exactScores ||
    a.username.localeCompare(b.username)
  );
}

function isTied(a: Tally, b: Tally): boolean {
  return a.points === b.points && a.exactScores === b.exactScores;
}

/** Rang de l'entrée `index` : 1 + nombre de joueurs strictement devant elle. */
function rankAt(sorted: Tally[], index: number): number {
  let first = index;
  while (first > 0 && isTied(sorted[first - 1]!, sorted[index]!)) first -= 1;
  return first + 1;
}
