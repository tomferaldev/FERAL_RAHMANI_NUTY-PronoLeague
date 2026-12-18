import {
  EXACT_SCORE,
  GOOD_OUTCOME,
  WRONG_OUTCOME,
  computePoints,
  isExactScore,
  outcomeOf,
} from './scoring.js';

// Attendus calculés à la main : prono / résultat → points.
// Issue : vainqueur domicile (1), nul (0), vainqueur extérieur (-1).

describe('Constantes de points', () => {
  it('R1-R3 · score exact 3 points, bonne issue 1, mauvaise issue 0', () => {
    expect(EXACT_SCORE).toBe(3);
    expect(GOOD_OUTCOME).toBe(1);
    expect(WRONG_OUTCOME).toBe(0);
  });
});

describe('outcomeOf', () => {
  it('victoire domicile (homeScore > awayScore) → 1', () => {
    expect(outcomeOf({ homeScore: 2, awayScore: 1 })).toBe(1);
    expect(outcomeOf({ homeScore: 3, awayScore: 0 })).toBe(1);
  });

  it('nul (homeScore = awayScore) → 0', () => {
    expect(outcomeOf({ homeScore: 0, awayScore: 0 })).toBe(0);
    expect(outcomeOf({ homeScore: 2, awayScore: 2 })).toBe(0);
  });

  it('victoire extérieur (homeScore < awayScore) → -1', () => {
    expect(outcomeOf({ homeScore: 0, awayScore: 2 })).toBe(-1);
    expect(outcomeOf({ homeScore: 1, awayScore: 3 })).toBe(-1);
  });
});

describe('isExactScore', () => {
  it('R1 · même score domicile et extérieur → vrai', () => {
    expect(
      isExactScore(
        { homeScore: 0, awayScore: 0 },
        { homeScore: 0, awayScore: 0 },
      ),
    ).toBe(true);
    expect(
      isExactScore(
        { homeScore: 2, awayScore: 1 },
        { homeScore: 2, awayScore: 1 },
      ),
    ).toBe(true);
  });

  it('exact · même issue mais score différent → faux', () => {
    expect(
      isExactScore(
        { homeScore: 2, awayScore: 1 },
        { homeScore: 3, awayScore: 0 },
      ),
    ).toBe(false);
    expect(
      isExactScore(
        { homeScore: 1, awayScore: 1 },
        { homeScore: 2, awayScore: 2 },
      ),
    ).toBe(false);
  });

  it('exact · même nombre de buts à domicile seulement → faux', () => {
    expect(
      isExactScore(
        { homeScore: 2, awayScore: 0 },
        { homeScore: 2, awayScore: 1 },
      ),
    ).toBe(false);
  });

  it("exact · même nombre de buts à l'extérieur seulement → faux", () => {
    expect(
      isExactScore(
        { homeScore: 0, awayScore: 2 },
        { homeScore: 1, awayScore: 2 },
      ),
    ).toBe(false);
  });
});

describe('computePoints', () => {
  it('R1 · nul exact 0-0 / 0-0 → 3 points', () => {
    expect(
      computePoints(
        { homeScore: 0, awayScore: 0 },
        { homeScore: 0, awayScore: 0 },
      ),
    ).toBe(3);
  });

  it('R1 · score exact 2-1 / 2-1 → 3 points', () => {
    expect(
      computePoints(
        { homeScore: 2, awayScore: 1 },
        { homeScore: 2, awayScore: 1 },
      ),
    ).toBe(3);
  });

  it('R2 · bon vainqueur, mauvais score 2-1 / 3-0 → 1 point', () => {
    expect(
      computePoints(
        { homeScore: 2, awayScore: 1 },
        { homeScore: 3, awayScore: 0 },
      ),
    ).toBe(1);
  });

  it('R2 · bon vainqueur extérieur, mauvais score 0-2 / 1-3 → 1 point', () => {
    expect(
      computePoints(
        { homeScore: 0, awayScore: 2 },
        { homeScore: 1, awayScore: 3 },
      ),
    ).toBe(1);
  });

  it('R2 · nul prédit, autre nul 1-1 / 2-2 → 1 point', () => {
    expect(
      computePoints(
        { homeScore: 1, awayScore: 1 },
        { homeScore: 2, awayScore: 2 },
      ),
    ).toBe(1);
  });

  it('R2 · même nombre de buts à domicile, pas exact 2-0 / 2-1 → 1 point (tue la mutation && → ||)', () => {
    expect(
      computePoints(
        { homeScore: 2, awayScore: 0 },
        { homeScore: 2, awayScore: 1 },
      ),
    ).toBe(1);
  });

  it('R2 · bon vainqueur extérieur, pas exact 1-2 / 0-2 → 1 point', () => {
    expect(
      computePoints(
        { homeScore: 1, awayScore: 2 },
        { homeScore: 0, awayScore: 2 },
      ),
    ).toBe(1);
  });

  it('R3 · mauvaise issue 2-1 / 1-2 → 0 point', () => {
    expect(
      computePoints(
        { homeScore: 2, awayScore: 1 },
        { homeScore: 1, awayScore: 2 },
      ),
    ).toBe(0);
  });

  it('R3 · victoire domicile prédite, nul réel 1-0 / 1-1 → 0 point', () => {
    expect(
      computePoints(
        { homeScore: 1, awayScore: 0 },
        { homeScore: 1, awayScore: 1 },
      ),
    ).toBe(0);
  });

  it('R3 · nul prédit, victoire domicile réelle 0-0 / 1-0 → 0 point', () => {
    expect(
      computePoints(
        { homeScore: 0, awayScore: 0 },
        { homeScore: 1, awayScore: 0 },
      ),
    ).toBe(0);
  });
});
