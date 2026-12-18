import { buildStandings } from './build-standings.js';

const alice = { userId: 1, username: 'alice' };
const bob = { userId: 2, username: 'bob' };
const carol = { userId: 3, username: 'carol' };

const scored = (
  userId: number,
  prediction: [number, number],
  result: [number, number],
) => ({
  userId,
  prediction: { homeScore: prediction[0], awayScore: prediction[1] },
  result: { homeScore: result[0], awayScore: result[1] },
});

describe('buildStandings', () => {
  it('classe par points décroissants', () => {
    // alice : 2-1 pour 2-1 = 3 ; bob : 1-0 pour 2-1 = 1
    const standings = buildStandings(
      [bob, alice],
      [scored(1, [2, 1], [2, 1]), scored(2, [1, 0], [2, 1])],
    );
    expect(standings).toEqual([
      { rank: 1, userId: 1, username: 'alice', points: 3, exactScores: 1 },
      { rank: 2, userId: 2, username: 'bob', points: 1, exactScores: 0 },
    ]);
  });

  it('R8 : à égalité de points, le plus de scores exacts passe devant', () => {
    // alice : 1 exact (3) + 0 = 3 ; bob : 3 bonnes issues (1+1+1) = 3 ; mêmes points
    const standings = buildStandings(
      [alice, bob],
      [
        scored(1, [2, 1], [2, 1]), // 3
        scored(1, [0, 1], [1, 0]), // 0
        scored(2, [1, 0], [3, 0]), // 1
        scored(2, [0, 0], [1, 1]), // 1
        scored(2, [0, 2], [1, 3]), // 1
      ],
    );
    expect(standings.map((s) => [s.username, s.points, s.exactScores])).toEqual(
      [
        ['alice', 3, 1],
        ['bob', 3, 0],
      ],
    );
    expect(standings.map((s) => s.rank)).toEqual([1, 2]);
  });

  it('ex aequo complets : même rang, pseudo alphabétique, rang suivant sauté', () => {
    // bob et alice : 1 point, 0 exact ; carol : 3 points
    const standings = buildStandings(
      [bob, alice, carol],
      [
        scored(2, [1, 0], [2, 0]),
        scored(1, [1, 0], [2, 0]),
        scored(3, [2, 0], [2, 0]),
      ],
    );
    expect(standings.map((s) => [s.username, s.rank])).toEqual([
      ['carol', 1],
      ['alice', 2],
      ['bob', 2],
    ]);
  });

  it('un membre sans pronostic apparaît avec 0 point', () => {
    const standings = buildStandings([alice, bob], [scored(1, [1, 0], [1, 0])]);
    expect(standings[1]).toEqual({
      rank: 2,
      userId: 2,
      username: 'bob',
      points: 0,
      exactScores: 0,
    });
  });

  it('sans aucun pronostic, tous les membres sont premiers ex aequo à 0', () => {
    const standings = buildStandings([bob, alice], []);
    expect(standings.map((s) => [s.username, s.points, s.rank])).toEqual([
      ['alice', 0, 1],
      ['bob', 0, 1],
    ]);
  });

  it('ignore les pronostics d’un joueur qui n’est pas membre', () => {
    const standings = buildStandings([alice], [scored(99, [1, 0], [1, 0])]);
    expect(standings).toHaveLength(1);
    expect(standings[0]?.points).toBe(0);
  });

  it('ligue sans membre : classement vide', () => {
    expect(buildStandings([], [])).toEqual([]);
  });
});
