// Statut d'un match (R4 : coup d'envoi strict). Fonctions pures : l'instant « maintenant » est passé en paramètre.

export type MatchStatus = 'upcoming' | 'locked' | 'finished';

export interface MatchTiming {
  kickoffAt: Date;
  homeScore: number | null;
  awayScore: number | null;
}

/** Vrai STRICTEMENT avant le coup d'envoi (comparaison d'instants en millisecondes, donc en UTC). */
export function isBeforeKickoff(now: Date, kickoffAt: Date): boolean {
  return now.getTime() < kickoffAt.getTime();
}

/** `finished` dès que le résultat est saisi ; sinon `upcoming` avant le coup d'envoi, `locked` à partir de celui-ci. */
export function matchStatus(now: Date, match: MatchTiming): MatchStatus {
  if (match.homeScore !== null && match.awayScore !== null) {
    return 'finished';
  }
  return isBeforeKickoff(now, match.kickoffAt) ? 'upcoming' : 'locked';
}
