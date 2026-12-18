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
  status: string;
  result: { homeScore: number; awayScore: number } | null;
  myPrediction: { homeScore: number; awayScore: number } | null;
  myPoints: number | null;
}

describe('Matchs', () => {
  let t: TestApp;
  let admin: RegisteredUser;
  let alice: RegisteredUser;
  let bob: RegisteredUser;
  const http = () => request(t.app.getHttpServer());
  const auth = (user: RegisteredUser) => ({
    Authorization: `Bearer ${user.token}`,
  });
  const createMatch = (body: object, user: RegisteredUser = admin) =>
    http().post('/api/admin/matches').set(auth(user)).send(body);

  beforeAll(async () => {
    t = await createTestApp('2026-06-01T17:00:00Z');
    admin = await registerUser(t, 'chef');
    await makeAdmin(t, admin.id);
    alice = await registerUser(t, 'alice');
    bob = await registerUser(t, 'bob');
  });

  afterAll(async () => {
    await t.close();
  });

  describe('POST /api/admin/matches', () => {
    it('crée un match et renvoie 201 avec un coup d envoi en UTC', async () => {
      const response = await createMatch({
        homeTeam: '  France ',
        awayTeam: 'Brésil',
        kickoffAt: '2026-06-01T20:00:00+02:00',
      }).expect(201);
      expect(response.body).toEqual({
        id: expect.any(Number),
        homeTeam: 'France',
        awayTeam: 'Brésil',
        kickoffAt: '2026-06-01T18:00:00.000Z',
        homeScore: null,
        awayScore: null,
      });
    });

    it.each([
      ['sans fuseau', { kickoffAt: '2026-06-01T18:00:00' }],
      ['date seule', { kickoffAt: '2026-06-01' }],
      ['date impossible', { kickoffAt: '2026-13-45T18:00:00Z' }],
      ['texte', { kickoffAt: 'demain' }],
      ['absente', { kickoffAt: undefined }],
      ['équipe à domicile vide', { homeTeam: '   ' }],
      ['équipe à l extérieur vide', { awayTeam: '' }],
      ['équipe trop longue', { homeTeam: 'x'.repeat(41) }],
      ['équipes identiques', { awayTeam: 'france' }],
    ])('refuse en 400 : %s', async (_cas, override) => {
      await createMatch({
        homeTeam: 'France',
        awayTeam: 'Brésil',
        kickoffAt: '2026-06-01T18:00:00Z',
        ...override,
      }).expect(400);
    });

    it('401 sans jeton', async () => {
      await http()
        .post('/api/admin/matches')
        .send({
          homeTeam: 'A',
          awayTeam: 'B',
          kickoffAt: '2026-06-01T18:00:00Z',
        })
        .expect(401);
    });

    it('403 pour un joueur non administrateur', async () => {
      await createMatch(
        { homeTeam: 'A', awayTeam: 'B', kickoffAt: '2026-06-01T18:00:00Z' },
        alice,
      ).expect(403);
    });
  });

  describe('GET /api/matches', () => {
    let ids: { late: number; early: number; sameTime: number };

    beforeAll(async () => {
      await t.prisma.match.deleteMany();
      const late = await t.prisma.match.create({
        data: {
          homeTeam: 'Late',
          awayTeam: 'L2',
          kickoffAt: new Date('2026-06-03T18:00:00Z'),
        },
      });
      const early = await t.prisma.match.create({
        data: {
          homeTeam: 'Early',
          awayTeam: 'E2',
          kickoffAt: new Date('2026-06-02T18:00:00Z'),
        },
      });
      const sameTime = await t.prisma.match.create({
        data: {
          homeTeam: 'Same',
          awayTeam: 'S2',
          kickoffAt: new Date('2026-06-02T18:00:00Z'),
        },
      });
      ids = { late: late.id, early: early.id, sameTime: sameTime.id };
    });

    it('401 sans jeton', async () => {
      await http().get('/api/matches').expect(401);
    });

    it('trie par coup d envoi puis par id', async () => {
      const response = await http()
        .get('/api/matches')
        .set(auth(alice))
        .expect(200);
      const body = response.body as MatchBody[];
      expect(body.map((m) => m.id)).toEqual([
        ids.early,
        ids.sameTime,
        ids.late,
      ]);
      expect(body[0]).toEqual({
        id: ids.early,
        homeTeam: 'Early',
        awayTeam: 'E2',
        kickoffAt: '2026-06-02T18:00:00.000Z',
        status: 'upcoming',
        result: null,
        myPrediction: null,
        myPoints: null,
      });
    });

    it('statut upcoming avant, locked pile au coup d envoi et après', async () => {
      const statusOf = async () => {
        const response = await http()
          .get(`/api/matches/${ids.early}`)
          .set(auth(alice))
          .expect(200);
        return (response.body as MatchBody).status;
      };
      t.clock.set('2026-06-02T17:59:59.999Z');
      expect(await statusOf()).toBe('upcoming');
      t.clock.set('2026-06-02T18:00:00Z');
      expect(await statusOf()).toBe('locked');
      t.clock.set('2026-06-02T19:00:00Z');
      expect(await statusOf()).toBe('locked');
      t.clock.set('2026-06-01T17:00:00Z');
    });

    it('n expose que le pronostic du joueur connecté (R7)', async () => {
      await t.prisma.prediction.createMany({
        data: [
          { userId: alice.id, matchId: ids.early, homeScore: 1, awayScore: 0 },
          { userId: bob.id, matchId: ids.early, homeScore: 4, awayScore: 4 },
        ],
      });
      const asAlice = (
        await http()
          .get(`/api/matches/${ids.early}`)
          .set(auth(alice))
          .expect(200)
      ).body as MatchBody;
      const asBob = (
        await http().get(`/api/matches/${ids.early}`).set(auth(bob)).expect(200)
      ).body as MatchBody;
      expect(asAlice.myPrediction).toEqual({ homeScore: 1, awayScore: 0 });
      expect(asBob.myPrediction).toEqual({ homeScore: 4, awayScore: 4 });
      const list = (
        await http().get('/api/matches').set(auth(alice)).expect(200)
      ).body as MatchBody[];
      expect(JSON.stringify(list)).not.toContain('"homeScore":4');
    });

    it('myPoints calculé sur un match terminé (R1-R3)', async () => {
      // Résultat 2-1 : Alice 1-0 = bonne issue = 1 point ; Bob 2-1 = exact = 3 points ; Charlie 0-0 = 0 point.
      const charlie = await registerUser(t, 'charlie');
      await t.prisma.prediction.deleteMany({ where: { matchId: ids.early } });
      await t.prisma.prediction.createMany({
        data: [
          { userId: alice.id, matchId: ids.early, homeScore: 1, awayScore: 0 },
          { userId: bob.id, matchId: ids.early, homeScore: 2, awayScore: 1 },
          {
            userId: charlie.id,
            matchId: ids.early,
            homeScore: 0,
            awayScore: 0,
          },
        ],
      });
      await t.prisma.match.update({
        where: { id: ids.early },
        data: { homeScore: 2, awayScore: 1 },
      });
      const fetchAs = async (user: RegisteredUser) =>
        (
          await http()
            .get(`/api/matches/${ids.early}`)
            .set(auth(user))
            .expect(200)
        ).body as MatchBody;
      const asAlice = await fetchAs(alice);
      expect(asAlice.status).toBe('finished');
      expect(asAlice.result).toEqual({ homeScore: 2, awayScore: 1 });
      expect(asAlice.myPoints).toBe(1);
      expect((await fetchAs(bob)).myPoints).toBe(3);
      expect((await fetchAs(charlie)).myPoints).toBe(0);
    });

    it('myPoints reste null sans pronostic, même sur un match terminé', async () => {
      const nobody = await registerUser(t, 'nobody');
      const body = (
        await http()
          .get(`/api/matches/${ids.early}`)
          .set(auth(nobody))
          .expect(200)
      ).body as MatchBody;
      expect(body.status).toBe('finished');
      expect(body.myPrediction).toBeNull();
      expect(body.myPoints).toBeNull();
    });
  });

  describe('GET /api/matches/:id', () => {
    it('404 pour un match inexistant', async () => {
      const response = await http()
        .get('/api/matches/999999')
        .set(auth(alice))
        .expect(404);
      expect((response.body as { message: string }).message).toBe(
        'Match introuvable',
      );
    });

    it('400 pour un id non numérique', async () => {
      await http().get('/api/matches/abc').set(auth(alice)).expect(400);
    });

    it('401 sans jeton', async () => {
      await http().get('/api/matches/1').expect(401);
    });
  });
});
