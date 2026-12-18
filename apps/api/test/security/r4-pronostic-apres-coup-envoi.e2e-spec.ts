import request from 'supertest';
import {
  makeAdmin,
  registerUser,
  type RegisteredUser,
} from '../support/auth-helpers.js';
import { createTestApp, TestApp } from '../support/test-app.js';

describe("Triche · R4 · pronostiquer après le coup d'envoi", () => {
  let t: TestApp;
  let admin: RegisteredUser;
  let player: RegisteredUser;
  const http = () => request(t.app.getHttpServer());
  const auth = (user: RegisteredUser) => ({
    Authorization: `Bearer ${user.token}`,
  });
  const predict = (matchId: number, body: object) =>
    http()
      .put(`/api/matches/${matchId}/prediction`)
      .set(auth(player))
      .send(body);

  async function createMatchAt18Utc(): Promise<number> {
    const response = await http()
      .post('/api/admin/matches')
      .set(auth(admin))
      .send({
        homeTeam: 'Espagne',
        awayTeam: 'Italie',
        kickoffAt: '2026-06-01T18:00:00Z',
      })
      .expect(201);
    return (response.body as { id: number }).id;
  }

  beforeAll(async () => {
    t = await createTestApp('2026-06-01T17:00:00Z'); // 1 h AVANT un coup d'envoi à 18:00Z
    admin = await registerUser(t, 'chef');
    await makeAdmin(t, admin.id);
    player = await registerUser(t, 'tricheur');
  });

  beforeEach(() => {
    t.clock.set('2026-06-01T17:00:00Z');
  });

  afterAll(async () => {
    await t.close();
  });

  it("refuse avec 403 un pronostic envoyé 1 h après le coup d'envoi, rien n'est écrit", async () => {
    const matchId = await createMatchAt18Utc();
    t.clock.set('2026-06-01T19:00:00Z'); // 1 h APRÈS
    await predict(matchId, { homeScore: 1, awayScore: 0 }).expect(403);
    expect(await t.prisma.prediction.count({ where: { matchId } })).toBe(0);
  });

  it("refuse avec 403 un pronostic envoyé pile au coup d'envoi", async () => {
    const matchId = await createMatchAt18Utc();
    t.clock.set('2026-06-01T18:00:00.000Z');
    await predict(matchId, { homeScore: 1, awayScore: 0 }).expect(403);
    expect(await t.prisma.prediction.count({ where: { matchId } })).toBe(0);
  });

  it("refuse de changer après coup un pronostic posé avant le coup d'envoi : il reste inchangé", async () => {
    const matchId = await createMatchAt18Utc();
    await predict(matchId, { homeScore: 0, awayScore: 1 }).expect(200);

    t.clock.set('2026-06-01T20:00:00Z'); // le joueur « connaît » le score final
    await predict(matchId, { homeScore: 3, awayScore: 2 }).expect(403);

    const stored = await t.prisma.prediction.findUniqueOrThrow({
      where: { userId_matchId: { userId: player.id, matchId } },
    });
    expect(stored).toMatchObject({ homeScore: 0, awayScore: 1 });
  });
});
