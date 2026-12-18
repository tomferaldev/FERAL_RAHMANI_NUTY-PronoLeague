import request from 'supertest';
import {
  makeAdmin,
  registerUser,
  type RegisteredUser,
} from '../support/auth-helpers.js';
import { createTestApp, TestApp } from '../support/test-app.js';

describe("Triche · R5 · modifier le pronostic d'un autre joueur en envoyant son identifiant", () => {
  let t: TestApp;
  let admin: RegisteredUser;
  let alice: RegisteredUser;
  let bob: RegisteredUser;
  let matchId: number;
  const http = () => request(t.app.getHttpServer());
  const auth = (user: RegisteredUser) => ({
    Authorization: `Bearer ${user.token}`,
  });
  const predictionOf = (userId: number, onMatch: number = matchId) =>
    t.prisma.prediction.findUnique({
      where: { userId_matchId: { userId, matchId: onMatch } },
    });

  beforeAll(async () => {
    t = await createTestApp('2026-06-01T17:00:00Z');
    admin = await registerUser(t, 'chef');
    await makeAdmin(t, admin.id);
    alice = await registerUser(t, 'alice');
    bob = await registerUser(t, 'bob');
    const response = await http()
      .post('/api/admin/matches')
      .set(auth(admin))
      .send({
        homeTeam: 'Portugal',
        awayTeam: 'Maroc',
        kickoffAt: '2026-06-01T18:00:00Z',
      })
      .expect(201);
    matchId = (response.body as { id: number }).id;
    await http()
      .put(`/api/matches/${matchId}/prediction`)
      .set(auth(alice))
      .send({ homeScore: 1, awayScore: 0 })
      .expect(200);
  });

  afterAll(async () => {
    await t.close();
  });

  it("Bob envoie userId d'Alice dans le corps : le pronostic d'Alice est inchangé, seul celui de Bob est écrit", async () => {
    const aliceBefore = await predictionOf(alice.id);

    await http()
      .put(`/api/matches/${matchId}/prediction`)
      .set(auth(bob))
      .send({ userId: alice.id, homeScore: 9, awayScore: 9 })
      .expect(200);

    expect(await predictionOf(alice.id)).toEqual(aliceBefore);
    expect(await predictionOf(bob.id)).toMatchObject({
      userId: bob.id,
      homeScore: 9,
      awayScore: 9,
    });
  });

  it("Bob envoie l'id du pronostic d'Alice et un autre matchId : ignorés, l'URL et le jeton font foi", async () => {
    const aliceBefore = await predictionOf(alice.id);

    await http()
      .put(`/api/matches/${matchId}/prediction`)
      .set(auth(bob))
      .send({
        id: aliceBefore?.id,
        matchId: matchId + 1000,
        homeScore: 4,
        awayScore: 4,
      })
      .expect(200);

    expect(await predictionOf(alice.id)).toEqual(aliceBefore);
    expect(await predictionOf(bob.id)).toMatchObject({
      homeScore: 4,
      awayScore: 4,
    });
    expect(await t.prisma.prediction.count({ where: { matchId } })).toBe(2);
  });

  it("Bob envoie userId d'Alice dans la query : ignoré", async () => {
    const aliceBefore = await predictionOf(alice.id);

    await http()
      .put(`/api/matches/${matchId}/prediction?userId=${alice.id}`)
      .set(auth(bob))
      .send({ homeScore: 7, awayScore: 7 })
      .expect(200);

    expect(await predictionOf(alice.id)).toEqual(aliceBefore);
    expect(await predictionOf(bob.id)).toMatchObject({
      homeScore: 7,
      awayScore: 7,
    });
  });

  it("GET /api/matches/:id d'Alice montre toujours son propre pronostic 1-0", async () => {
    const response = await http()
      .get(`/api/matches/${matchId}`)
      .set(auth(alice))
      .expect(200);
    expect((response.body as { myPrediction: unknown }).myPrediction).toEqual({
      homeScore: 1,
      awayScore: 0,
    });
  });
});
