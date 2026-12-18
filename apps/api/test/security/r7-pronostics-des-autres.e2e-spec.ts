import request from 'supertest';
import {
  makeAdmin,
  registerUser,
  type RegisteredUser,
} from '../support/auth-helpers.js';
import { createTestApp, TestApp } from '../support/test-app.js';

interface PredictionsBody {
  revealed: boolean;
  predictions: { userId: number; homeScore: number; awayScore: number }[];
}

describe("Triche · R7 · lire les pronostics des autres avant le coup d'envoi", () => {
  let t: TestApp;
  let alice: RegisteredUser;
  let bob: RegisteredUser;
  let leagueId: number;
  let matchId: number;
  const http = () => request(t.app.getHttpServer());
  const auth = (user: RegisteredUser) => ({
    Authorization: `Bearer ${user.token}`,
  });

  beforeAll(async () => {
    t = await createTestApp('2026-06-01T17:00:00Z');
    const admin = await registerUser(t, 'chef');
    await makeAdmin(t, admin.id);
    alice = await registerUser(t, 'alice');
    bob = await registerUser(t, 'bob');
    const league = (
      await http()
        .post('/api/leagues')
        .set(auth(alice))
        .send({ name: 'Les amis' })
        .expect(201)
    ).body as { id: number; inviteCode: string };
    leagueId = league.id;
    await http()
      .post('/api/leagues/join')
      .set(auth(bob))
      .send({ inviteCode: league.inviteCode })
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
    await http()
      .put(`/api/matches/${matchId}/prediction`)
      .set(auth(alice))
      .send({ homeScore: 1, awayScore: 0 })
      .expect(200);
    await http()
      .put(`/api/matches/${matchId}/prediction`)
      .set(auth(bob))
      .send({ homeScore: 3, awayScore: 3 })
      .expect(200);
  });

  afterAll(async () => {
    await t.close();
  });

  const readAs = async (user: RegisteredUser, query = '') =>
    (
      await http()
        .get(`/api/leagues/${leagueId}/matches/${matchId}/predictions${query}`)
        .set(auth(user))
        .expect(200)
    ).body as PredictionsBody;

  it("avant le coup d'envoi, Alice ne reçoit que son pronostic, sans trace de celui de Bob", async () => {
    const body = await readAs(alice);
    expect(body.revealed).toBe(false);
    expect(body.predictions).toHaveLength(1);
    expect(body.predictions[0]).toMatchObject({
      userId: alice.id,
      homeScore: 1,
      awayScore: 0,
    });
    expect(JSON.stringify(body)).not.toContain('bob');
  });

  it("envoyer userId de Bob en query ne change rien : l'identité vient du jeton", async () => {
    const body = await readAs(alice, `?userId=${bob.id}`);
    expect(body.predictions.map((p) => p.userId)).toEqual([alice.id]);
  });
});
