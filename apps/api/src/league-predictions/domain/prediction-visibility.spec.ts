import { arePredictionsRevealed, withPoints } from './prediction-visibility.js';

const kickoffAt = new Date('2026-06-01T18:00:00Z');

describe('R7 · arePredictionsRevealed', () => {
  it("1 h avant le coup d'envoi : caché", () => {
    expect(
      arePredictionsRevealed(new Date('2026-06-01T17:00:00Z'), kickoffAt),
    ).toBe(false);
  });

  it("1 ms avant le coup d'envoi : caché", () => {
    expect(
      arePredictionsRevealed(new Date('2026-06-01T17:59:59.999Z'), kickoffAt),
    ).toBe(false);
  });

  it("pile au coup d'envoi : révélé", () => {
    expect(arePredictionsRevealed(kickoffAt, kickoffAt)).toBe(true);
  });

  it('1 h après : révélé', () => {
    expect(
      arePredictionsRevealed(new Date('2026-06-01T19:00:00Z'), kickoffAt),
    ).toBe(true);
  });

  it("compare des instants UTC : coup d'envoi 20:00+02:00 = 18:00Z", () => {
    const kickoffParis = new Date('2026-06-01T20:00:00+02:00');
    expect(
      arePredictionsRevealed(new Date('2026-06-01T17:59:00Z'), kickoffParis),
    ).toBe(false);
    expect(
      arePredictionsRevealed(new Date('2026-06-01T18:00:00Z'), kickoffParis),
    ).toBe(true);
  });
});

describe('withPoints', () => {
  const prediction = { homeScore: 2, awayScore: 1 };

  it('sans résultat : points null', () => {
    expect(withPoints(prediction, null)).toEqual({
      ...prediction,
      points: null,
    });
  });

  it('score exact 2-1 : 3 points', () => {
    expect(withPoints(prediction, { homeScore: 2, awayScore: 1 }).points).toBe(
      3,
    );
  });

  it('bonne issue, score différent (2-1 pour 3-0) : 1 point', () => {
    expect(withPoints(prediction, { homeScore: 3, awayScore: 0 }).points).toBe(
      1,
    );
  });

  it('mauvaise issue (2-1 pour 0-1) : 0 point', () => {
    expect(withPoints(prediction, { homeScore: 0, awayScore: 1 }).points).toBe(
      0,
    );
  });
});
