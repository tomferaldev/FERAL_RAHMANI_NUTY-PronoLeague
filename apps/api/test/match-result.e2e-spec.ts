import request from 'supertest';
import {
  makeAdmin,
  registerUser,
  type RegisteredUser,
} from './support/auth-helpers.js';
import { createTestApp, TestApp } from './support/test-app.js';

interface MatchBody {
  id: number;
  homeTeam: string;
  awayTeam: string;
  kickoffAt: string;
  homeScore: number | null;
  awayScore: number | null;
}

interface MatchViewBody {
  id: number;
  status: string;
  result: { homeScore: number; awayScore: number } | null;
  myPrediction: { homeScore: number; awayScore: number } | null;
  myPoints: number | null;
}

const KICKOFF = '2026-06-02T18:00:00Z';
const BEFORE_KICKOFF = '2026-06-02T17:59:59.999Z';
const AT_KICKOFF = '2026-06-02T18:00:00Z';
const AFTER_KICKOFF = '2026-06-02T19:00:00Z';

describe('Saisie du résultat par un administrateur (PUT /api/admin/matches/:id/result)', () => {
  let t: TestApp;
  let admin: RegisteredUser;
  let alice: RegisteredUser;
  const http = () => request(t.app.getHttpServer());
  const auth = (user: RegisteredUser) => ({
    Authorization: `Bearer ${user.token}`,
  });
  const putResult = (
    matchId: number,
    body: object,
    user: RegisteredUser = admin,
  ) =>
    http()
      .put(`/api/admin/matches/${matchId}/result`)
      .set(auth(user))
      .send(body);

  /** Crée un match directement en base, coup d'envoi fixe à KICKOFF. */
  const createMatch = async (homeTeam: string): Promise<number> => {
    const match = await t.prisma.match.create({
      data: {
        homeTeam,
        awayTeam: 'Adversaire',
        kickoffAt: new Date(KICKOFF),
      },
    });
    return match.id;
  };

  const scoresInDb = async (matchId: number) => {
    const match = await t.prisma.match.findUniqueOrThrow({
      where: { id: matchId },
    });
    return { homeScore: match.homeScore, awayScore: match.awayScore };
  };

  beforeAll(async () => {
    t = await createTestApp('2026-06-01T17:00:00Z');
    admin = await registerUser(t, 'chef');
    await makeAdmin(t, admin.id);
    alice = await registerUser(t, 'alice');
  });

  afterAll(async () => {
    await t.close();
  });

  describe('règle : pas de saisie avant le coup d envoi', () => {
    it('409 une seconde avant le coup d envoi, et rien n est écrit en base', async () => {
      const matchId = await createMatch('Avant');
      t.clock.set(BEFORE_KICKOFF);

      const response = await putResult(matchId, {
        homeScore: 2,
        awayScore: 1,
      }).expect(409);

      expect((response.body as { message: string }).message).toBe(
        "Le match n'a pas encore commencé",
      );
      expect(await scoresInDb(matchId)).toEqual({
        homeScore: null,
        awayScore: null,
      });
      t.clock.set('2026-06-01T17:00:00Z');
    });

    it('200 pile au coup d envoi (le match a commencé)', async () => {
      const matchId = await createMatch('Pile');
      t.clock.set(AT_KICKOFF);

      await putResult(matchId, { homeScore: 2, awayScore: 1 }).expect(200);

      expect(await scoresInDb(matchId)).toEqual({ homeScore: 2, awayScore: 1 });
      t.clock.set('2026-06-01T17:00:00Z');
    });

    it('200 après le coup d envoi, avec le match renvoyé', async () => {
      const matchId = await createMatch('Apres');
      t.clock.set(AFTER_KICKOFF);

      const response = await putResult(matchId, {
        homeScore: 2,
        awayScore: 1,
      }).expect(200);

      expect(response.body).toEqual({
        id: matchId,
        homeTeam: 'Apres',
        awayTeam: 'Adversaire',
        kickoffAt: '2026-06-02T18:00:00.000Z',
        homeScore: 2,
        awayScore: 1,
      } satisfies MatchBody);
      t.clock.set('2026-06-01T17:00:00Z');
    });
  });

  describe('droits et existence', () => {
    it('403 pour un joueur non administrateur, et rien n est écrit en base', async () => {
      const matchId = await createMatch('Triche');
      t.clock.set(AFTER_KICKOFF);

      await putResult(matchId, { homeScore: 5, awayScore: 0 }, alice).expect(
        403,
      );

      expect(await scoresInDb(matchId)).toEqual({
        homeScore: null,
        awayScore: null,
      });
      t.clock.set('2026-06-01T17:00:00Z');
    });

    it('401 sans jeton', async () => {
      const matchId = await createMatch('Sansjeton');
      t.clock.set(AFTER_KICKOFF);

      await http()
        .put(`/api/admin/matches/${matchId}/result`)
        .send({ homeScore: 1, awayScore: 0 })
        .expect(401);
      t.clock.set('2026-06-01T17:00:00Z');
    });

    it('404 pour un match inexistant', async () => {
      t.clock.set(AFTER_KICKOFF);

      const response = await putResult(999999, {
        homeScore: 1,
        awayScore: 0,
      }).expect(404);

      expect((response.body as { message: string }).message).toBe(
        'Match introuvable',
      );
      t.clock.set('2026-06-01T17:00:00Z');
    });
  });

  describe('validation des scores (400)', () => {
    it.each([
      ['score négatif', { homeScore: -1, awayScore: 0 }],
      ['score décimal', { homeScore: 1.5, awayScore: 0 }],
      ['score trop grand', { homeScore: 100, awayScore: 0 }],
      ['score en chaîne', { homeScore: '2', awayScore: 1 }],
      ['champ manquant', { homeScore: 2 }],
      ['corps vide', {}],
    ])('400 : %s', async (_cas, body) => {
      const matchId = await createMatch('Invalide');
      t.clock.set(AFTER_KICKOFF);

      await putResult(matchId, body).expect(400);

      expect(await scoresInDb(matchId)).toEqual({
        homeScore: null,
        awayScore: null,
      });
      t.clock.set('2026-06-01T17:00:00Z');
    });
  });

  describe('correction d un résultat déjà saisi', () => {
    it('200 et la nouvelle valeur remplace l ancienne', async () => {
      const matchId = await createMatch('Correction');
      t.clock.set(AFTER_KICKOFF);
      await putResult(matchId, { homeScore: 2, awayScore: 1 }).expect(200);

      const response = await putResult(matchId, {
        homeScore: 0,
        awayScore: 3,
      }).expect(200);

      expect(response.body).toMatchObject({ homeScore: 0, awayScore: 3 });
      expect(await scoresInDb(matchId)).toEqual({ homeScore: 0, awayScore: 3 });
      t.clock.set('2026-06-01T17:00:00Z');
    });
  });

  describe('parcours : résultat puis points du joueur', () => {
    it('après saisie, GET /api/matches renvoie status finished et myPoints 1 (bonne issue, pas exact)', async () => {
      const matchId = await createMatch('Parcours');
      // Pronostic d'Alice : 1-0 (victoire domicile). Résultat saisi : 2-1 (victoire domicile).
      // Même issue, score différent : R2 = 1 point.
      await t.prisma.prediction.create({
        data: { userId: alice.id, matchId, homeScore: 1, awayScore: 0 },
      });
      t.clock.set(AFTER_KICKOFF);

      await putResult(matchId, { homeScore: 2, awayScore: 1 }).expect(200);

      const list = (
        await http().get('/api/matches').set(auth(alice)).expect(200)
      ).body as MatchViewBody[];
      const view = list.find((match) => match.id === matchId);
      expect(view).toMatchObject({
        status: 'finished',
        result: { homeScore: 2, awayScore: 1 },
        myPrediction: { homeScore: 1, awayScore: 0 },
        myPoints: 1,
      });
      t.clock.set('2026-06-01T17:00:00Z');
    });
  });
});
