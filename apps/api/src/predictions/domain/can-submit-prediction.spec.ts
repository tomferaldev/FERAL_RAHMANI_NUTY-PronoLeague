import { canSubmitPrediction } from './can-submit-prediction.js';

const KICKOFF = new Date('2026-06-01T18:00:00Z');

describe('canSubmitPrediction', () => {
  it('R4 · accepté 1 ms avant le coup d envoi', () => {
    expect(
      canSubmitPrediction(new Date('2026-06-01T17:59:59.999Z'), KICKOFF),
    ).toBe(true);
  });

  it('R4 · accepté 1 h avant le coup d envoi', () => {
    expect(canSubmitPrediction(new Date('2026-06-01T17:00:00Z'), KICKOFF)).toBe(
      true,
    );
  });

  it('R4 · refusé pile au coup d envoi (strictement avant)', () => {
    expect(
      canSubmitPrediction(new Date('2026-06-01T18:00:00.000Z'), KICKOFF),
    ).toBe(false);
  });

  it('R4 · refusé 1 h après le coup d envoi', () => {
    expect(canSubmitPrediction(new Date('2026-06-01T19:00:00Z'), KICKOFF)).toBe(
      false,
    );
  });

  describe('R4 · coup d envoi dans un autre fuseau : 20:00+02:00 = 18:00Z', () => {
    const kickoffParis = new Date('2026-06-01T20:00:00+02:00');

    it('accepté à 17:59:59.999Z', () => {
      expect(
        canSubmitPrediction(new Date('2026-06-01T17:59:59.999Z'), kickoffParis),
      ).toBe(true);
    });

    it('refusé à 18:00:00.000Z', () => {
      expect(
        canSubmitPrediction(new Date('2026-06-01T18:00:00.000Z'), kickoffParis),
      ).toBe(false);
    });

    it('refusé à 19:00+01:00 (même instant que 18:00Z)', () => {
      expect(
        canSubmitPrediction(
          new Date('2026-06-01T19:00:00+01:00'),
          kickoffParis,
        ),
      ).toBe(false);
    });
  });
});
