import request from 'supertest';
import {
  makeAdmin,
  registerUser,
  type RegisteredUser,
} from './support/auth-helpers.js';
import { createTestApp, TestApp } from './support/test-app.js';

const BEFORE_KICKOFFS = '2026-06-02T12:00:00Z';
const AFTER_KICKOFFS = '2026-06-02T22:00:00Z';

describe('Classement de la ligue (GET /api/leagues/:id/standings)', () => {
  let t: TestApp;
  let admin: RegisteredUser;
  const http = () => request(t.app.getHttpServer());
  const auth = (user: RegisteredUser) => ({
    Authorization: `Bearer ${user.token}`,
  });

  const createLeague = async (owner: RegisteredUser): Promise<number> => {
    const response = await http()
      .post('/api/leagues')
      .set(auth(owner))
      .send({ name: 'Ligue du classement' })
      .expect(201);
    return (response.body as { id: number }).id;
  };

  const join = async (user: RegisteredUser, leagueId: number) => {
    const league = await t.prisma.league.findUniqueOrThrow({
      where: { id: leagueId },
    });
    await http()
      .post('/api/leagues/join')
      .set(auth(user))
      .send({ inviteCode: league.inviteCode })
      .expect(200);
  };

  const createMatch = async (kickoffAt: string): Promise<number> => {
    const response = await http()
      .post('/api/admin/matches')
      .set(auth(admin))
      .send({ homeTeam: 'Domicile', awayTeam: 'Exterieur', kickoffAt })
      .expect(201);
    return (response.body as { id: number }).id;
  };

  const predict = (
    user: RegisteredUser,
    matchId: number,
    homeScore: number,
    awayScore: number,
  ) =>
    http()
      .put(`/api/matches/${matchId}/prediction`)
      .set(auth(user))
      .send({ homeScore, awayScore })
      .expect(200);

  const setResult = (matchId: number, homeScore: number, awayScore: number) =>
    http()
      .put(`/api/admin/matches/${matchId}/result`)
      .set(auth(admin))
      .send({ homeScore, awayScore })
      .expect(200);

  beforeAll(async () => {
    t = await createTestApp(BEFORE_KICKOFFS);
    admin = await registerUser(t, 'chef');
    await makeAdmin(t, admin.id);
  });

  afterAll(async () => {
    await t.close();
  });

  it('parcours complet : 2 joueurs, 2 matchs, résultats saisis, classement attendu', async () => {
    t.clock.set(BEFORE_KICKOFFS);
    const alice = await registerUser(t, 'alice');
    const bob = await registerUser(t, 'bob');
    const carol = await registerUser(t, 'carol'); // membre sans pronostic
    const dave = await registerUser(t, 'dave'); // hors ligue
    const leagueId = await createLeague(alice);
    await join(bob, leagueId);
    await join(carol, leagueId);

    const match1 = await createMatch('2026-06-02T18:00:00Z'); // résultat 2-1
    const match2 = await createMatch('2026-06-02T20:00:00Z'); // résultat 1-1
    const match3 = await createMatch('2026-06-02T21:00:00Z'); // sans résultat

    await predict(alice, match1, 2, 1); // exact : 3
    await predict(alice, match2, 0, 0); // nul, autre nul : 1
    await predict(bob, match1, 0, 1); // mauvaise issue : 0
    await predict(bob, match2, 1, 1); // exact : 3
    await predict(bob, match3, 5, 0); // match sans résultat : ignoré
    await predict(dave, match1, 2, 1); // pas membre : ignoré

    t.clock.set(AFTER_KICKOFFS);
    await setResult(match1, 2, 1);
    await setResult(match2, 1, 1);

    const response = await http()
      .get(`/api/leagues/${leagueId}/standings`)
      .set(auth(bob))
      .expect(200);

    expect(response.body).toEqual([
      {
        rank: 1,
        userId: alice.id,
        username: 'alice',
        points: 4,
        exactScores: 1,
      },
      { rank: 2, userId: bob.id, username: 'bob', points: 3, exactScores: 1 },
      {
        rank: 3,
        userId: carol.id,
        username: 'carol',
        points: 0,
        exactScores: 0,
      },
    ]);
  });

  it('401 sans jeton, 404 ligue inexistante, 400 id non numérique', async () => {
    const user = await registerUser(t, 'curieux');
    await http().get('/api/leagues/1/standings').expect(401);
    await http().get('/api/leagues/9999/standings').set(auth(user)).expect(404);
    await http().get('/api/leagues/abc/standings').set(auth(user)).expect(400);
  });
});
