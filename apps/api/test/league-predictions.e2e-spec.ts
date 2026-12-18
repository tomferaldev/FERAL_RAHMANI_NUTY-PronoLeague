import request from 'supertest';
import {
  makeAdmin,
  registerUser,
  type RegisteredUser,
} from './support/auth-helpers.js';
import { createTestApp, TestApp } from './support/test-app.js';

interface PredictionsBody {
  matchId: number;
  revealed: boolean;
  result: { homeScore: number; awayScore: number } | null;
  predictions: {
    userId: number;
    username: string;
    homeScore: number;
    awayScore: number;
    points: number | null;
  }[];
}

describe('R7 · GET /api/leagues/:id/matches/:matchId/predictions', () => {
  let t: TestApp;
  let admin: RegisteredUser;
  let alice: RegisteredUser;
  let bob: RegisteredUser;
  let outsider: RegisteredUser;
  let leagueId: number;
  let matchId: number;
  const http = () => request(t.app.getHttpServer());
  const auth = (user: RegisteredUser) => ({
    Authorization: `Bearer ${user.token}`,
  });
  const url = (league = leagueId, match = matchId) =>
    `/api/leagues/${league}/matches/${match}/predictions`;
  const read = async (user: RegisteredUser) =>
    (await http().get(url()).set(auth(user)).expect(200))
      .body as PredictionsBody;

  async function predict(
    user: RegisteredUser,
    homeScore: number,
    awayScore: number,
  ) {
    await http()
      .put(`/api/matches/${matchId}/prediction`)
      .set(auth(user))
      .send({ homeScore, awayScore })
      .expect(200);
  }

  beforeAll(async () => {
    t = await createTestApp('2026-06-01T17:00:00Z');
    admin = await registerUser(t, 'chef');
    await makeAdmin(t, admin.id);
    alice = await registerUser(t, 'alice');
    bob = await registerUser(t, 'bob');
    outsider = await registerUser(t, 'intrus');
    const league = await http()
      .post('/api/leagues')
      .set(auth(alice))
      .send({ name: 'Les amis' })
      .expect(201);
    const created = league.body as { id: number; inviteCode: string };
    leagueId = created.id;
    await http()
      .post('/api/leagues/join')
      .set(auth(bob))
      .send({ inviteCode: created.inviteCode })
      .expect(200);
    const match = await http()
      .post('/api/admin/matches')
      .set(auth(admin))
      .send({
        homeTeam: 'Portugal',
        awayTeam: 'Maroc',
        kickoffAt: '2026-06-01T18:00:00Z',
      })
      .expect(201);
    matchId = (match.body as { id: number }).id;
    await predict(alice, 2, 1);
    await predict(bob, 0, 0);
    // L'intrus pronostique aussi, mais n'est pas membre de la ligue.
    await predict(outsider, 2, 1);
  });

  afterAll(async () => {
    await t.close();
  });

  it("1 h avant le coup d'envoi : seul le pronostic du demandeur, revealed false", async () => {
    t.clock.set('2026-06-01T17:00:00Z');
    expect(await read(alice)).toEqual({
      matchId,
      revealed: false,
      result: null,
      predictions: [
        {
          userId: alice.id,
          username: 'alice',
          homeScore: 2,
          awayScore: 1,
          points: null,
        },
      ],
    });
    const bobView = await read(bob);
    expect(bobView.revealed).toBe(false);
    expect(bobView.predictions.map((p) => p.userId)).toEqual([bob.id]);
  });

  it("un membre sans pronostic voit une liste vide avant le coup d'envoi", async () => {
    t.clock.set('2026-06-01T17:00:00Z');
    const carol = await registerUser(t, 'carol');
    const league = await t.prisma.league.findUniqueOrThrow({
      where: { id: leagueId },
    });
    await http()
      .post('/api/leagues/join')
      .set(auth(carol))
      .send({ inviteCode: league.inviteCode })
      .expect(200);
    expect((await read(carol)).predictions).toEqual([]);
  });

  it("pile au coup d'envoi : les pronostics des membres sont révélés, pas ceux des non-membres", async () => {
    t.clock.set('2026-06-01T18:00:00Z');
    const body = await read(alice);
    expect(body.revealed).toBe(true);
    expect(body.result).toBeNull();
    expect(body.predictions).toEqual([
      {
        userId: alice.id,
        username: 'alice',
        homeScore: 2,
        awayScore: 1,
        points: null,
      },
      {
        userId: bob.id,
        username: 'bob',
        homeScore: 0,
        awayScore: 0,
        points: null,
      },
    ]);
  });

  it('1 h après, résultat 2-1 saisi : points 3 (exact) et 0 (mauvaise issue)', async () => {
    t.clock.set('2026-06-01T19:00:00Z');
    await http()
      .put(`/api/admin/matches/${matchId}/result`)
      .set(auth(admin))
      .send({ homeScore: 2, awayScore: 1 })
      .expect(200);
    const body = await read(bob);
    expect(body.revealed).toBe(true);
    expect(body.result).toEqual({ homeScore: 2, awayScore: 1 });
    expect(body.predictions.map((p) => [p.username, p.points])).toEqual([
      ['alice', 3],
      ['bob', 0],
    ]);
  });

  it("non-membre : 403, même après le coup d'envoi", async () => {
    await http().get(url()).set(auth(outsider)).expect(403);
  });

  it('sans jeton : 401', async () => {
    await http().get(url()).expect(401);
  });

  it('ligue inexistante : 404 ; match inexistant : 404 ; identifiant non numérique : 400', async () => {
    await http().get(url(99999, matchId)).set(auth(alice)).expect(404);
    await http().get(url(leagueId, 99999)).set(auth(alice)).expect(404);
    await http()
      .get(`/api/leagues/abc/matches/${matchId}/predictions`)
      .set(auth(alice))
      .expect(400);
  });
});
