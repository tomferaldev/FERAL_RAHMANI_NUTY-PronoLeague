import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app.js';

describe('GET /api/health', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
  });

  afterAll(async () => {
    await t.close();
  });

  it('répond 200 { status: "ok" } sans authentification', async () => {
    await request(t.app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect({ status: 'ok' });
  });

  it('répond 404 sur une route inconnue', async () => {
    await request(t.app.getHttpServer())
      .get('/api/route-inexistante')
      .expect(404);
  });
});
