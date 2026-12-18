import { apiFetch } from './client';

/**
 * Appels de l'espace administrateur. Le front n'applique aucune règle :
 * les erreurs 400 / 403 / 409 de l'API sont affichées telles quelles (voir `ApiError`).
 */

/** Forme minimale d'un match renvoyée par `GET /api/matches`. */
export type MatchStatus = 'upcoming' | 'locked' | 'finished';

export interface MatchResult {
  homeScore: number;
  awayScore: number;
}

export interface AdminMatch {
  id: number;
  homeTeam: string;
  awayTeam: string;
  kickoffAt: string;
  status: MatchStatus;
  result: MatchResult | null;
}

export interface CreateMatchInput {
  homeTeam: string;
  awayTeam: string;
  /** Instant en UTC, au format ISO 8601 avec `Z`. */
  kickoffAt: string;
}

export function fetchAdminMatches() {
  return apiFetch<AdminMatch[]>('/matches');
}

export function createMatch(input: CreateMatchInput) {
  return apiFetch<AdminMatch>('/admin/matches', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function saveMatchResult(matchId: number, result: MatchResult) {
  return apiFetch<AdminMatch>(`/admin/matches/${matchId}/result`, {
    method: 'PUT',
    body: JSON.stringify(result),
  });
}
