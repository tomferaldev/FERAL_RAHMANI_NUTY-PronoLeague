import request from 'supertest';
import {
  makeAdmin,
  registerUser,
  type RegisteredUser,
} from './support/auth-helpers.js';
import { createTestApp, TestApp } from './support/test-app.js';

/** Clés autorisées dans le corps de toute erreur : un seul format pour toute l'API. */
const ERROR_BODY_KEYS = ['statusCode', 'error', 'message'];

const TOO_BIG_ID = '99999999999';

describe('Format et codes des erreurs', () => {
  let t: TestApp;
  let admin: RegisteredUser;
  let alice: RegisteredUser;
  const http = () => request(t.app.getHttpServer());
  const auth = (user: RegisteredUser) => ({
    Authorization: `Bearer ${user.token}`,
  });

  beforeAll(async () => {
    t = await createTestApp('2026-06-01T17:00:00Z');
    alice = await registerUser(t, 'alice');
    admin = await registerUser(t, 'admin_test');
    await makeAdmin(t, admin.id);
  });

  afterAll(async () => {
    await t.close();
  });

  it('toute erreur a le même format : statusCode, error, message', async () => {
    const bodies = [
      (await http().get('/api/me').expect(401)).body,
      (await http().get('/api/route-inexistante').expect(404)).body,
      (await http().post('/api/auth/register').send({}).expect(400)).body,
      (await http().get('/api/leagues/abc').set(auth(alice)).expect(400)).body,
      (await http().get('/api/leagues/999').set(auth(alice)).expect(404)).body,
    ] as Array<Record<string, unknown>>;
    for (const body of bodies) {
      expect(
        Object.keys(body).every((key) => ERROR_BODY_KEYS.includes(key)),
      ).toBe(true);
      expect(typeof body.message).toBe('string');
      expect(body.statusCode).toEqual(expect.any(Number));
    }
  });

  describe('401 non authentifié', () => {
    it('sans jeton : message en français, en-tête WWW-Authenticate, format unique', async () => {
      const response = await http().get('/api/me').expect(401);
      expect(response.headers['www-authenticate']).toMatch(/^Bearer/);
      expect(response.body).toEqual({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Authentification requise',
      });
    });

    it('jeton mal formé : même message français, sans détail en anglais', async () => {
      const response = await http()
        .get('/api/me')
        .set('Authorization', 'Bearer abc.def.ghi')
        .expect(401);
      expect(response.body).toEqual({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Authentification requise',
      });
    });

    it('en-tête Authorization d’un autre schéma : même message français', async () => {
      const response = await http()
        .get('/api/leagues')
        .set('Authorization', 'Basic dXNlcjpwYXNz')
        .expect(401);
      expect(response.body.message).toBe('Authentification requise');
    });
  });

  describe('404 route inconnue', () => {
    it('message en français au lieu de « Cannot GET … »', async () => {
      const response = await http().get('/api/route-inexistante').expect(404);
      expect(response.body).toEqual({
        statusCode: 404,
        error: 'Not Found',
        message: 'Route introuvable',
      });
    });
  });

  describe('400 entrée invalide', () => {
    it('erreurs de validation : message texte en français, format unique', async () => {
      const response = await http()
        .post('/api/auth/register')
        .send({})
        .expect(400);
      expect(typeof response.body.message).toBe('string');
      expect(response.body.message).toContain('Le pseudo est obligatoire');
      expect(response.body.message).toContain(
        'Le mot de passe est obligatoire',
      );
      expect(response.body.statusCode).toBe(400);
      expect(response.body.error).toBe('Bad Request');
    });

    it('JSON mal formé : 400 avec un message en français', async () => {
      const response = await http()
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('{"username":')
        .expect(400);
      expect(response.body).toEqual({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Le corps de la requête n’est pas un JSON valide',
      });
    });
  });

  describe('identifiant dans l’URL', () => {
    it.each([
      ['non numérique', '/api/leagues/abc', 'GET'],
      ['zéro', '/api/leagues/0', 'GET'],
      ['trop grand (32 bits dépassés)', `/api/leagues/${TOO_BIG_ID}`, 'GET'],
      [
        'trop grand sur les standings',
        `/api/leagues/${TOO_BIG_ID}/standings`,
        'GET',
      ],
      ['trop grand sur un match', `/api/matches/${TOO_BIG_ID}`, 'GET'],
      ['non numérique sur un match', '/api/matches/abc', 'GET'],
      [
        'trop grand sur un pronostic',
        `/api/matches/${TOO_BIG_ID}/prediction`,
        'PUT',
      ],
    ])(
      '%s → 400 avec un message français, jamais 500',
      async (_label, url, method) => {
        const request_ = method === 'PUT' ? http().put(url) : http().get(url);
        const response = await request_
          .set(auth(alice))
          .send({ homeScore: 1, awayScore: 0 })
          .expect(400);
        expect(response.body.message).toBe(
          'Identifiant invalide : un entier positif est attendu',
        );
      },
    );

    it('PUT /api/admin/matches/abc/result (admin) → 400', async () => {
      const response = await http()
        .put('/api/admin/matches/abc/result')
        .set(auth(admin))
        .send({ homeScore: 1, awayScore: 0 })
        .expect(400);
      expect(response.body.message).toBe(
        'Identifiant invalide : un entier positif est attendu',
      );
    });

    it('PUT /api/admin/matches/trop-grand/result (admin) → 400, pas 500', async () => {
      await http()
        .put(`/api/admin/matches/${TOO_BIG_ID}/result`)
        .set(auth(admin))
        .send({ homeScore: 1, awayScore: 0 })
        .expect(400);
    });

    it('identifiant invalide sans jeton : 401 (l’authentification passe avant la validation)', async () => {
      await http().get('/api/matches/abc').expect(401);
    });

    it('identifiant valide mais inexistant reste 404', async () => {
      await http().get('/api/matches/999').set(auth(alice)).expect(404);
      await http().get('/api/leagues/999').set(auth(alice)).expect(404);
    });
  });
});
