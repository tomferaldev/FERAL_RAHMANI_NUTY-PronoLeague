/**
 * Appels de l'API pour les ligues, le classement et les pronostics d'un match (voir docs/api.md).
 * Le front affiche ce que l'API renvoie : rangs, points et visibilité (R6, R7, R8) viennent du serveur.
 */
import { apiFetch } from './client';
import type { Score } from './matches';

export interface League {
  id: number;
  name: string;
  inviteCode: string;
  ownerId: number;
  createdAt: string;
}

export interface LeagueSummary extends League {
  memberCount: number;
}

export interface LeagueMember {
  id: number;
  username: string;
}

export interface LeagueDetail extends League {
  members: LeagueMember[];
}

/** Une ligne du classement ; `rank` est partagé par les ex aequo (1, 2, 2, 4). */
export interface StandingRow {
  rank: number;
  userId: number;
  username: string;
  points: number;
  exactScores: number;
}

export interface MemberPrediction extends Score {
  userId: number;
  username: string;
  /** `null` tant que le résultat n'est pas saisi. */
  points: number | null;
}

export interface MatchPredictions {
  matchId: number;
  /** `false` avant le coup d'envoi : seul le pronostic du demandeur est renvoyé. */
  revealed: boolean;
  result: Score | null;
  predictions: MemberPrediction[];
}

export function fetchLeagues() {
  return apiFetch<LeagueSummary[]>('/leagues');
}

export function createLeague(name: string) {
  return apiFetch<League>('/leagues', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

export function joinLeague(inviteCode: string) {
  return apiFetch<League>('/leagues/join', {
    method: 'POST',
    body: JSON.stringify({ inviteCode }),
  });
}

export function fetchLeague(leagueId: number) {
  return apiFetch<LeagueDetail>(`/leagues/${leagueId}`);
}

export function fetchStandings(leagueId: number) {
  return apiFetch<StandingRow[]>(`/leagues/${leagueId}/standings`);
}

export function fetchMatchPredictions(leagueId: number, matchId: number) {
  return apiFetch<MatchPredictions>(
    `/leagues/${leagueId}/matches/${matchId}/predictions`,
  );
}
