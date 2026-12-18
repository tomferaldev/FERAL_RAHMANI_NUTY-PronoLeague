import request from 'supertest';
import { registerUser, type RegisteredUser } from './support/auth-helpers.js';
import { createTestApp, TestApp } from './support/test-app.js';

interface LeagueBody {
  id: number;
  name: string;
  inviteCode: string;
  ownerId: number;
  createdAt: string;
}

describe('Ligues', () => {
  let t: TestApp;
  let alice: RegisteredUser;
  let bob: RegisteredUser;
  let charlie: RegisteredUser;
  const http = () => request(t.app.getHttpServer());
  const auth = (user: RegisteredUser) => ({
    Authorization: `Bearer ${user.token}`,
  });

  async function createLeague(user: RegisteredUser, name: string) {
    const response = await http()
      .post('/api/leagues')
      .set(auth(user))
      .send({ name })
      .expect(201);
    return response.body as LeagueBody;
  }

  beforeAll(async () => {
    t = await createTestApp();
    alice = await registerUser(t, 'alice');
    bob = await registerUser(t, 'bob');
    charlie = await registerUser(t, 'charlie');
  });

  afterAll(async () => {
    await t.close();
  });

  describe('POST /api/leagues', () => {
    it('crée la ligue : 201, code à 6 caractères sans ambiguïté, créateur propriétaire et membre', async () => {
      const league = await createLeague(alice, '  Les potes  ');

      expect(league).toEqual({
        id: expect.any(Number),
        name: 'Les potes',
        inviteCode: expect.stringMatching(/^[A-HJKMNP-Z2-9]{6}$/),
        ownerId: alice.id,
        createdAt: '2026-01-01T12:00:00.000Z',
      });
      const member = await t.prisma.leagueMember.findUnique({
        where: { leagueId_userId: { leagueId: league.id, userId: alice.id } },
      });
      expect(member).not.toBeNull();
    });

    it('donne un code différent à chaque ligue', async () => {
      const first = await createLeague(alice, 'Première');
      const second = await createLeague(alice, 'Seconde');
      expect(first.inviteCode).not.toBe(second.inviteCode);
    });

    it('ignore un ownerId envoyé dans le corps : le propriétaire est celui du jeton', async () => {
      const response = await http()
        .post('/api/leagues')
        .set(auth(bob))
        .send({ name: 'Triche', ownerId: alice.id, userId: alice.id })
        .expect(201);
      expect((response.body as LeagueBody).ownerId).toBe(bob.id);
    });

    it.each([
      ['vide', ''],
      ['uniquement des espaces', '    '],
      ['de 41 caractères', 'x'.repeat(41)],
    ])('nom %s → 400', async (_label, name) => {
      await http()
        .post('/api/leagues')
        .set(auth(alice))
        .send({ name })
        .expect(400);
    });

    it('nom absent ou non textuel → 400', async () => {
      await http().post('/api/leagues').set(auth(alice)).send({}).expect(400);
      await http()
        .post('/api/leagues')
        .set(auth(alice))
        .send({ name: 42 })
        .expect(400);
    });

    it('accepte un nom de 40 caractères', async () => {
      await createLeague(alice, 'x'.repeat(40));
    });

    it('sans jeton → 401', async () => {
      await http().post('/api/leagues').send({ name: 'Ligue' }).expect(401);
    });
  });

  describe('POST /api/leagues/join', () => {
    it('Bob rejoint avec le code en minuscules et espaces : 200 et la ligue', async () => {
      const league = await createLeague(alice, 'Rejoindre');

      const response = await http()
        .post('/api/leagues/join')
        .set(auth(bob))
        .send({ inviteCode: `  ${league.inviteCode.toLowerCase()} ` })
        .expect(200);

      expect(response.body).toEqual(league);
      const members = await t.prisma.leagueMember.findMany({
        where: { leagueId: league.id },
      });
      expect(members.map((m) => m.userId)).toEqual(
        expect.arrayContaining([alice.id, bob.id]),
      );
      expect(members).toHaveLength(2);
    });

    it('déjà membre → 200 sans doublon (idempotent), y compris le créateur', async () => {
      const league = await createLeague(alice, 'Idempotent');
      for (let i = 0; i < 2; i++) {
        await http()
          .post('/api/leagues/join')
          .set(auth(bob))
          .send({ inviteCode: league.inviteCode })
          .expect(200);
      }
      await http()
        .post('/api/leagues/join')
        .set(auth(alice))
        .send({ inviteCode: league.inviteCode })
        .expect(200);

      const count = await t.prisma.leagueMember.count({
        where: { leagueId: league.id },
      });
      expect(count).toBe(2);
    });

    it('code inconnu → 404', async () => {
      await http()
        .post('/api/leagues/join')
        .set(auth(bob))
        .send({ inviteCode: 'ZZZZZZ' })
        .expect(404);
    });

    it('code absent, vide ou non textuel → 400', async () => {
      await http()
        .post('/api/leagues/join')
        .set(auth(bob))
        .send({})
        .expect(400);
      await http()
        .post('/api/leagues/join')
        .set(auth(bob))
        .send({ inviteCode: '   ' })
        .expect(400);
      await http()
        .post('/api/leagues/join')
        .set(auth(bob))
        .send({ inviteCode: 123456 })
        .expect(400);
    });

    it('sans jeton → 401', async () => {
      await http()
        .post('/api/leagues/join')
        .send({ inviteCode: 'ABCDEF' })
        .expect(401);
    });
  });

  describe('GET /api/leagues et GET /api/leagues/:id', () => {
    let league: LeagueBody;

    beforeAll(async () => {
      league = await createLeague(alice, 'Ligue partagée');
      await http()
        .post('/api/leagues/join')
        .set(auth(bob))
        .send({ inviteCode: league.inviteCode })
        .expect(200);
    });

    it('Alice et Bob voient la ligue dans leur liste, avec memberCount ; Charlie ne la voit pas', async () => {
      for (const user of [alice, bob]) {
        const response = await http()
          .get('/api/leagues')
          .set(auth(user))
          .expect(200);
        expect(response.body).toContainEqual({
          ...league,
          memberCount: 2,
        });
      }
      const forCharlie = await http()
        .get('/api/leagues')
        .set(auth(charlie))
        .expect(200);
      expect(forCharlie.body).toEqual([]);
    });

    it('un membre voit le détail avec la liste des membres (id, pseudo)', async () => {
      for (const user of [alice, bob]) {
        const response = await http()
          .get(`/api/leagues/${league.id}`)
          .set(auth(user))
          .expect(200);
        expect(response.body).toEqual({
          ...league,
          members: [
            { id: alice.id, username: 'alice' },
            { id: bob.id, username: 'bob' },
          ],
        });
      }
    });

    it('un non-membre (Charlie) → 403', async () => {
      await http()
        .get(`/api/leagues/${league.id}`)
        .set(auth(charlie))
        .expect(403);
    });

    it('ligue inexistante → 404', async () => {
      await http().get('/api/leagues/999999').set(auth(alice)).expect(404);
    });

    it('identifiant non numérique → 400', async () => {
      await http().get('/api/leagues/abc').set(auth(alice)).expect(400);
    });

    it('sans jeton → 401', async () => {
      await http().get('/api/leagues').expect(401);
      await http().get(`/api/leagues/${league.id}`).expect(401);
    });
  });
});
