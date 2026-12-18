import request from 'supertest';
import {
  DEFAULT_TEST_PASSWORD,
  makeAdmin,
  registerUser,
} from './support/auth-helpers.js';
import { createTestApp, TestApp } from './support/test-app.js';

const INVALID_CREDENTIALS = 'Pseudo ou mot de passe incorrect';

describe('Authentification', () => {
  let t: TestApp;
  const http = () => request(t.app.getHttpServer());

  beforeAll(async () => {
    t = await createTestApp();
  });

  afterAll(async () => {
    await t.close();
  });

  describe('POST /api/auth/register', () => {
    it('crée le compte : 201 + jeton + utilisateur sans hash de mot de passe', async () => {
      const response = await http()
        .post('/api/auth/register')
        .send({ username: 'alice', password: 'motdepasse' })
        .expect(201);

      expect(typeof response.body.token).toBe('string');
      expect(response.body.user).toEqual({
        id: expect.any(Number),
        username: 'alice',
        isAdmin: false,
      });
      expect(JSON.stringify(response.body)).not.toContain('motdepasse');
    });

    it('stocke un hash scrypt, jamais le mot de passe en clair', async () => {
      await http()
        .post('/api/auth/register')
        .send({ username: 'hashcheck', password: 'secret-en-clair' })
        .expect(201);
      const stored = await t.prisma.user.findUniqueOrThrow({
        where: { username: 'hashcheck' },
      });
      expect(stored.passwordHash).not.toContain('secret-en-clair');
      expect(stored.passwordHash.startsWith('$scrypt$')).toBe(true);
    });

    it('ignore un isAdmin envoyé dans le corps (le joueur reste non-admin)', async () => {
      const response = await http()
        .post('/api/auth/register')
        .send({ username: 'tricheur', password: 'motdepasse', isAdmin: true })
        .expect(201);
      expect(response.body.user.isAdmin).toBe(false);
    });

    it('pseudo déjà pris → 409', async () => {
      await registerUser(t, 'doublon');
      const response = await http()
        .post('/api/auth/register')
        .send({ username: 'doublon', password: 'autre-motdepasse' })
        .expect(409);
      expect(response.body.message).toBe('Ce pseudo est déjà pris');
    });

    it('mot de passe de 7 caractères (limite) → 400', async () => {
      await http()
        .post('/api/auth/register')
        .send({ username: 'bob', password: '1234567' })
        .expect(400);
    });

    it('mot de passe de 8 caractères (limite) → 201', async () => {
      await http()
        .post('/api/auth/register')
        .send({ username: 'bob8', password: '12345678' })
        .expect(201);
    });

    it.each([
      ['trop court (2 caractères)', 'ab'],
      ['trop long (21 caractères)', 'a'.repeat(21)],
      ['caractère interdit (espace)', 'jean pierre'],
      ['caractère interdit (accent)', 'josé'],
    ])('pseudo %s → 400', async (_label, username) => {
      await http()
        .post('/api/auth/register')
        .send({ username, password: 'motdepasse' })
        .expect(400);
    });

    it.each([
      ['3 caractères', 'abc'],
      ['20 caractères', 'a'.repeat(20)],
      ['tiret et underscore', 'Jo_e-42'],
    ])('pseudo valide (%s) → 201', async (_label, username) => {
      await http()
        .post('/api/auth/register')
        .send({ username, password: 'motdepasse' })
        .expect(201);
    });

    it('champs manquants → 400', async () => {
      await http().post('/api/auth/register').send({}).expect(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeAll(async () => {
      await registerUser(t, 'carole');
    });

    it('bons identifiants → 200 + jeton utilisable', async () => {
      const response = await http()
        .post('/api/auth/login')
        .send({ username: 'carole', password: DEFAULT_TEST_PASSWORD })
        .expect(200);

      expect(response.body.user).toEqual({
        id: expect.any(Number),
        username: 'carole',
        isAdmin: false,
      });
      await http()
        .get('/api/me')
        .set('Authorization', `Bearer ${response.body.token}`)
        .expect(200);
    });

    it('mauvais mot de passe → 401', async () => {
      const response = await http()
        .post('/api/auth/login')
        .send({ username: 'carole', password: 'pas-le-bon' })
        .expect(401);
      expect(response.body.message).toBe(INVALID_CREDENTIALS);
    });

    it('pseudo inconnu → 401 avec exactement la même réponse', async () => {
      const wrongPassword = await http()
        .post('/api/auth/login')
        .send({ username: 'carole', password: 'pas-le-bon' })
        .expect(401);
      const unknownUser = await http()
        .post('/api/auth/login')
        .send({ username: 'inconnu', password: 'pas-le-bon' })
        .expect(401);
      expect(unknownUser.body).toEqual(wrongPassword.body);
    });

    it('champs manquants → 400', async () => {
      await http()
        .post('/api/auth/login')
        .send({ username: 'carole' })
        .expect(400);
    });
  });

  describe('GET /api/me', () => {
    it("renvoie l'utilisateur du jeton, relu en base", async () => {
      const dora = await registerUser(t, 'dora');
      await makeAdmin(t, dora.id);

      const response = await http()
        .get('/api/me')
        .set('Authorization', `Bearer ${dora.token}`)
        .expect(200);

      expect(response.body).toEqual({
        id: dora.id,
        username: 'dora',
        isAdmin: true,
      });
    });

    it('sans jeton → 401', async () => {
      await http().get('/api/me').expect(401);
    });

    it('jeton bidon → 401', async () => {
      await http()
        .get('/api/me')
        .set('Authorization', 'Bearer pas.un.jeton')
        .expect(401);
    });

    it('jeton signé avec un autre secret → 401', async () => {
      const forged =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIn0.' +
        'dGhpcy1pcy1ub3QtYS12YWxpZC1zaWduYXR1cmUtYXQtYWxs';
      await http()
        .get('/api/me')
        .set('Authorization', `Bearer ${forged}`)
        .expect(401);
    });

    it("jeton d'un utilisateur supprimé → 401", async () => {
      const ghost = await registerUser(t, 'fantome');
      await t.prisma.user.delete({ where: { id: ghost.id } });
      await http()
        .get('/api/me')
        .set('Authorization', `Bearer ${ghost.token}`)
        .expect(401);
    });
  });

  describe('routes publiques', () => {
    it('GET /api/health reste accessible sans jeton', async () => {
      await http().get('/api/health').expect(200);
    });
  });
});
