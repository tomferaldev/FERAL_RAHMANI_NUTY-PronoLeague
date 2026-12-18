import { isBeforeKickoff, matchStatus } from './match-status.js';

const KICKOFF = new Date('2026-06-01T18:00:00Z');
const NO_RESULT = { kickoffAt: KICKOFF, homeScore: null, awayScore: null };

describe('isBeforeKickoff', () => {
  it('est vrai 1 ms avant le coup d envoi', () => {
    expect(isBeforeKickoff(new Date('2026-06-01T17:59:59.999Z'), KICKOFF)).toBe(
      true,
    );
  });

  it('est faux pile au coup d envoi (strictement avant)', () => {
    expect(isBeforeKickoff(new Date('2026-06-01T18:00:00.000Z'), KICKOFF)).toBe(
      false,
    );
  });

  it('est faux après le coup d envoi', () => {
    expect(isBeforeKickoff(new Date('2026-06-01T18:00:00.001Z'), KICKOFF)).toBe(
      false,
    );
  });

  it('compare des instants, pas des heures locales : 20:00+02:00 = 18:00Z', () => {
    const kickoff = new Date('2026-06-01T20:00:00+02:00');
    expect(isBeforeKickoff(new Date('2026-06-01T17:59:59Z'), kickoff)).toBe(
      true,
    );
    expect(isBeforeKickoff(new Date('2026-06-01T18:00:00Z'), kickoff)).toBe(
      false,
    );
  });
});

describe('matchStatus', () => {
  it('upcoming 1 ms avant le coup d envoi', () => {
    expect(matchStatus(new Date('2026-06-01T17:59:59.999Z'), NO_RESULT)).toBe(
      'upcoming',
    );
  });

  it('locked pile au coup d envoi', () => {
    expect(matchStatus(KICKOFF, NO_RESULT)).toBe('locked');
  });

  it('locked après le coup d envoi sans résultat', () => {
    expect(matchStatus(new Date('2026-06-01T20:00:00Z'), NO_RESULT)).toBe(
      'locked',
    );
  });

  it('finished dès que le résultat est saisi', () => {
    const finished = { kickoffAt: KICKOFF, homeScore: 2, awayScore: 1 };
    expect(matchStatus(new Date('2026-06-01T20:00:00Z'), finished)).toBe(
      'finished',
    );
  });

  it('finished même si le résultat est 0-0', () => {
    const goalless = { kickoffAt: KICKOFF, homeScore: 0, awayScore: 0 };
    expect(matchStatus(new Date('2026-06-01T20:00:00Z'), goalless)).toBe(
      'finished',
    );
  });
});
