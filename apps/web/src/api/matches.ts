/**
 * Appels de l'API pour les matchs et les pronostics (voir docs/api.md).
 * Le front affiche ce que l'API renvoie : statut, verrouillage et points viennent du serveur.
 */
import { apiFetch } from './client';

/** `upcoming` : pronostics ouverts · `locked` : coup d'envoi passé · `finished` : résultat saisi. */
export type MatchStatus = 'upcoming' | 'locked' | 'finished';

export interface Score {
  homeScore: number;
  awayScore: number;
}

/** Un match vu par le joueur connecté (`GET /api/matches`). */
export interface MatchView {
  id: number;
  homeTeam: string;
  awayTeam: string;
  /** Instant ISO 8601 en UTC. */
  kickoffAt: string;
  status: MatchStatus;
  result: Score | null;
  myPrediction: Score | null;
  /** Points gagnés, seulement si le match est terminé et pronostiqué. */
  myPoints: number | null;
}

export function fetchMatches() {
  return apiFetch<MatchView[]>('/matches');
}

/** Crée ou remplace le pronostic du joueur connecté ; renvoie la vue du match à jour. */
export function savePrediction(matchId: number, score: Score) {
  return apiFetch<MatchView>(`/matches/${matchId}/prediction`, {
    method: 'PUT',
    body: JSON.stringify(score),
  });
}
