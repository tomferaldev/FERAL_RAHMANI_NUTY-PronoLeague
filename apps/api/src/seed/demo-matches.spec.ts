import { buildDemoMatches } from './demo-matches.js';

const NOW = new Date('2026-06-01T12:00:00Z');
const HOUR_MS = 3_600_000;

describe('buildDemoMatches', () => {
  const matches = buildDemoMatches(NOW);
  const finished = matches.filter(
    (m) => m.kickoffAt < NOW && m.homeScore !== null,
  );
  const started = matches.filter(
    (m) => m.kickoffAt < NOW && m.homeScore === null,
  );
  const upcoming = matches.filter((m) => m.kickoffAt > NOW);

  it('contient 3 matchs terminés, 2 commencés sans résultat et 5 à venir', () => {
    expect(finished).toHaveLength(3);
    expect(started).toHaveLength(2);
    expect(upcoming).toHaveLength(5);
  });

  it('un match terminé a un résultat complet (les deux scores), un autre jamais un seul', () => {
    for (const match of matches) {
      expect(match.homeScore === null).toBe(match.awayScore === null);
    }
    expect(upcoming.every((m) => m.homeScore === null)).toBe(true);
  });

  it("calcule les coups d'envoi relativement à « maintenant »", () => {
    const soonest = upcoming
      .map((m) => m.kickoffAt.getTime() - NOW.getTime())
      .sort((a, b) => a - b)[0];
    expect(soonest).toBe(2 * HOUR_MS);
  });

  it("ne produit pas deux fois la même affiche (clé d'idempotence du seed)", () => {
    const keys = matches.map((m) => `${m.homeTeam}|${m.awayTeam}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('une équipe ne joue pas contre elle-même', () => {
    for (const match of matches) {
      expect(match.homeTeam).not.toBe(match.awayTeam);
    }
  });
});
