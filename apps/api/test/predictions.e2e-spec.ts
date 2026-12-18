import request from 'supertest';
import {
  makeAdmin,
  registerUser,
  type RegisteredUser,
} from './support/auth-helpers.js';
import { createTestApp, TestApp } from './support/test-app.js';

interface Score {
  homeScore: number;
  awayScore: number;
}

interface MatchBody {
  id: number;
  status: string;
  myPrediction: Score | null;
}

const BEFORE_KICKOFF = '2026-06-01T17:00:00Z';
const KICKOFF = '2026-06-01T18:00:00Z';

describe('Pronostics · PUT /api/matches/:matchId/prediction', () => {
  let t: TestApp;
  let admin: RegisteredUser;
  let alice: RegisteredUser;
  let bob: RegisteredUser;
  const http = () => request(t.app.getHttpServer());
  const auth = (user: RegisteredUser) => ({
    Authorization: `Bearer ${user.token}`,
  });
  const predict = (matchId: number | string, body: object, user = alice) =>
    http().put(`/api/matches/${matchId}/prediction`).set(auth(user)).send(body);

  async function createMatch(kickoffAt: string = KICKOFF): Promise<number> {
    const response = await http()
      .post('/api/admin/matches')
      .set(auth(admin))
      .send({ homeTeam: 'France', awayTeam: 'Brésil', kickoffAt })
      .expect(201);
    return (response.body as { id: number }).id;
  }

  const predictionsOf = (matchId: number) =>
    t.prisma.prediction.findMany({ where: { matchId } });

  beforeAll(async () => {
    t = await createTestApp(BEFORE_KICKOFF);
    admin = await registerUser(t, 'chef');
    await makeAdmin(t, admin.id);
    alice = await registerUser(t, 'alice');
    bob = await registerUser(t, 'bob');
  });

  beforeEach(() => {
    t.clock.set(BEFORE_KICKOFF);
  });

  afterAll(async () => {
    await t.close();
  });

  it('crée le pronostic et renvoie 200 avec la vue du match du joueur', async () => {
    const matchId = await createMatch();
    const response = await predict(matchId, {
      homeScore: 2,
      awayScore: 1,
    }).expect(200);
    expect(response.body).toEqual({
      id: matchId,
      homeTeam: 'France',
      awayTeam: 'Brésil',
      kickoffAt: '2026-06-01T18:00:00.000Z',
      status: 'upcoming',
      result: null,
      myPrediction: { homeScore: 2, awayScore: 1 },
      myPoints: null,
    });
  });

  it('R5 · deux envois successifs : un seul pronostic en base, avec la 2e valeur', async () => {
    const matchId = await createMatch();
    await predict(matchId, { homeScore: 2, awayScore: 1 }).expect(200);
    const response = await predict(matchId, {
      homeScore: 0,
      awayScore: 0,
    }).expect(200);

    expect((response.body as MatchBody).myPrediction).toEqual({
      homeScore: 0,
      awayScore: 0,
    });
    const stored = await predictionsOf(matchId);
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({
      userId: alice.id,
      homeScore: 0,
      awayScore: 0,
    });
  });

  it('R5 · chaque joueur a son propre pronostic sur le même match', async () => {
    const matchId = await createMatch();
    await predict(matchId, { homeScore: 1, awayScore: 0 }, alice).expect(200);
    await predict(matchId, { homeScore: 3, awayScore: 3 }, bob).expect(200);

    const stored = await predictionsOf(matchId);
    expect(stored).toHaveLength(2);
    expect(stored.find((p) => p.userId === alice.id)).toMatchObject({
      homeScore: 1,
      awayScore: 0,
    });
    expect(stored.find((p) => p.userId === bob.id)).toMatchObject({
      homeScore: 3,
      awayScore: 3,
    });
  });

  it('R4 · accepté 1 ms avant le coup d envoi', async () => {
    const matchId = await createMatch();
    t.clock.set('2026-06-01T17:59:59.999Z');
    await predict(matchId, { homeScore: 1, awayScore: 1 }).expect(200);
    expect(await predictionsOf(matchId)).toHaveLength(1);
  });

  it('R4 · refusé en 403 pile au coup d envoi, rien n est écrit', async () => {
    const matchId = await createMatch();
    t.clock.set(KICKOFF);
    const response = await predict(matchId, {
      homeScore: 1,
      awayScore: 1,
    }).expect(403);
    expect((response.body as { message: string }).message).toBe(
      "Le coup d'envoi est passé : les pronostics sont fermés",
    );
    expect(await predictionsOf(matchId)).toHaveLength(0);
  });

  it('R4 · refusé en 403 une heure après le coup d envoi, rien n est écrit', async () => {
    const matchId = await createMatch();
    t.clock.set('2026-06-01T19:00:00Z');
    await predict(matchId, { homeScore: 1, awayScore: 1 }).expect(403);
    expect(await predictionsOf(matchId)).toHaveLength(0);
  });

  it('R4 · coup d envoi à 20:00+02:00 : accepté à 17:59Z, refusé à 18:00Z', async () => {
    const matchId = await createMatch('2026-06-01T20:00:00+02:00');
    t.clock.set('2026-06-01T17:59:00Z');
    await predict(matchId, { homeScore: 2, awayScore: 0 }).expect(200);
    t.clock.set('2026-06-01T18:00:00Z');
    await predict(matchId, { homeScore: 0, awayScore: 2 }).expect(403);

    const stored = await predictionsOf(matchId);
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ homeScore: 2, awayScore: 0 });
  });

  it('R4 + R5 · un pronostic existant ne peut plus être modifié après le coup d envoi', async () => {
    const matchId = await createMatch();
    await predict(matchId, { homeScore: 1, awayScore: 0 }).expect(200);
    const [before] = await predictionsOf(matchId);

    t.clock.set('2026-06-01T18:30:00Z');
    await predict(matchId, { homeScore: 5, awayScore: 5 }).expect(403);

    const after = await predictionsOf(matchId);
    expect(after).toEqual([before]);
  });

  it.each([
    ['score domicile négatif', { homeScore: -1, awayScore: 0 }],
    ['score extérieur négatif', { homeScore: 0, awayScore: -1 }],
    ['score non entier', { homeScore: 1.5, awayScore: 0 }],
    ['score extérieur non entier', { homeScore: 0, awayScore: 2.5 }],
    ['score en chaîne', { homeScore: '2', awayScore: 1 }],
    ['score extérieur en chaîne', { homeScore: 2, awayScore: '1' }],
    ['score null', { homeScore: null, awayScore: 1 }],
    ['score domicile manquant', { awayScore: 1 }],
    ['score extérieur manquant', { homeScore: 1 }],
    ['corps vide', {}],
    ['score trop grand', { homeScore: 100, awayScore: 0 }],
    ['booléen', { homeScore: true, awayScore: 0 }],
  ])('400 et rien n est écrit : %s', async (_cas, body) => {
    const matchId = await createMatch();
    await predict(matchId, body).expect(400);
    expect(await predictionsOf(matchId)).toHaveLength(0);
  });

  it('accepte les bornes 0 et 99', async () => {
    const matchId = await createMatch();
    await predict(matchId, { homeScore: 0, awayScore: 99 }).expect(200);
  });

  it('400 si l identifiant du match n est pas numérique', async () => {
    await predict('abc', { homeScore: 1, awayScore: 0 }).expect(400);
  });

  it('404 « Match introuvable » si le match n existe pas', async () => {
    const response = await predict(999999, {
      homeScore: 1,
      awayScore: 0,
    }).expect(404);
    expect((response.body as { message: string }).message).toBe(
      'Match introuvable',
    );
  });

  it('401 sans jeton, rien n est écrit', async () => {
    const matchId = await createMatch();
    await http()
      .put(`/api/matches/${matchId}/prediction`)
      .send({ homeScore: 1, awayScore: 0 })
      .expect(401);
    expect(await predictionsOf(matchId)).toHaveLength(0);
  });

  it('GET /api/matches reflète le pronostic du joueur, et seulement le sien', async () => {
    const matchId = await createMatch();
    await predict(matchId, { homeScore: 4, awayScore: 2 }).expect(200);

    const forAlice = await http()
      .get('/api/matches')
      .set(auth(alice))
      .expect(200);
    const aliceView = (forAlice.body as MatchBody[]).find(
      (m) => m.id === matchId,
    );
    expect(aliceView?.myPrediction).toEqual({ homeScore: 4, awayScore: 2 });

    const forBob = await http().get('/api/matches').set(auth(bob)).expect(200);
    const bobView = (forBob.body as MatchBody[]).find((m) => m.id === matchId);
    expect(bobView?.myPrediction).toBeNull();
  });
});
