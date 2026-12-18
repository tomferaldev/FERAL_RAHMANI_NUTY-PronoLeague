const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

export interface DemoMatch {
  homeTeam: string;
  awayTeam: string;
  kickoffAt: Date;
  homeScore: number | null;
  awayScore: number | null;
}

/** Décalage du coup d'envoi par rapport à « maintenant » (négatif = déjà commencé) et résultat éventuel. */
interface DemoMatchTemplate {
  homeTeam: string;
  awayTeam: string;
  offsetMs: number;
  score?: [home: number, away: number];
}

// Équipes entièrement fictives : aucune donnée réelle.
const DEMO_MATCH_TEMPLATES: readonly DemoMatchTemplate[] = [
  // Terminés, avec résultat
  {
    homeTeam: 'Lions de Brumevert',
    awayTeam: 'Aigles du Rivage',
    offsetMs: -3 * DAY_MS,
    score: [2, 1],
  },
  {
    homeTeam: 'Corsaires de Pierrelune',
    awayTeam: 'Renards des Dunes',
    offsetMs: -2 * DAY_MS,
    score: [1, 1],
  },
  {
    homeTeam: 'Hérons du Marais',
    awayTeam: 'Bisons de Hautecime',
    offsetMs: -1 * DAY_MS,
    score: [0, 3],
  },
  // Commencés, résultat pas encore saisi
  {
    homeTeam: 'Tigres de Basse-Vallée',
    awayTeam: 'Loups du Couchant',
    offsetMs: -30 * 60_000,
  },
  {
    homeTeam: 'Faucons de Clairval',
    awayTeam: 'Ours de Granitbourg',
    offsetMs: -1 * HOUR_MS,
  },
  // À venir
  {
    homeTeam: 'Aigles du Rivage',
    awayTeam: 'Corsaires de Pierrelune',
    offsetMs: 2 * HOUR_MS,
  },
  {
    homeTeam: 'Renards des Dunes',
    awayTeam: 'Lions de Brumevert',
    offsetMs: 1 * DAY_MS,
  },
  {
    homeTeam: 'Bisons de Hautecime',
    awayTeam: 'Tigres de Basse-Vallée',
    offsetMs: 3 * DAY_MS,
  },
  {
    homeTeam: 'Loups du Couchant',
    awayTeam: 'Hérons du Marais',
    offsetMs: 5 * DAY_MS,
  },
  {
    homeTeam: 'Ours de Granitbourg',
    awayTeam: 'Faucons de Clairval',
    offsetMs: 7 * DAY_MS,
  },
];

/** Matchs de démo dont les coups d'envoi sont calculés à partir de `now` (instants UTC). */
export function buildDemoMatches(now: Date): DemoMatch[] {
  return DEMO_MATCH_TEMPLATES.map(
    ({ homeTeam, awayTeam, offsetMs, score }) => ({
      homeTeam,
      awayTeam,
      kickoffAt: new Date(now.getTime() + offsetMs),
      homeScore: score?.[0] ?? null,
      awayScore: score?.[1] ?? null,
    }),
  );
}
