import request from 'supertest';
import { registerUser } from '../support/auth-helpers.js';
import { createTestApp, TestApp } from '../support/test-app.js';

// Test de triche (AGENTS.md) : R6, seuls les membres d'une ligue voient son classement.
describe('Sécurité : classement d’une ligue dont on n’est pas membre (R6)', () => {
  let t: TestApp;
  const http = () => request(t.app.getHttpServer());

  beforeAll(async () => {
    t = await createTestApp('2026-06-03T12:00:00Z');
  });

  afterAll(async () => {
    await t.close();
  });

  it('403 pour un joueur connecté qui n’est pas membre, 200 pour le propriétaire', async () => {
    const owner = await registerUser(t, 'proprio');
    const intrus = await registerUser(t, 'intrus');
    const created = await http()
      .post('/api/leagues')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Ligue privee' })
      .expect(201);
    const leagueId = (created.body as { id: number }).id;

    await http()
      .get(`/api/leagues/${leagueId}/standings`)
      .set('Authorization', `Bearer ${intrus.token}`)
      .expect(403);
    await http()
      .get(`/api/leagues/${leagueId}/standings`)
      .set('Authorization', `Bearer ${owner.token}`)
      .expect(200);
  });
});
