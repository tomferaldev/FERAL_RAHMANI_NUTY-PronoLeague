import request from 'supertest';
import { makeAdmin, registerUser } from './support/auth-helpers.js';
import { createTestApp, TestApp } from './support/test-app.js';

describe('Rôle administrateur', () => {
  let t: TestApp;
  const http = () => request(t.app.getHttpServer());

  beforeAll(async () => {
    t = await createTestApp();
  });

  afterAll(async () => {
    await t.close();
  });

  describe('GET /api/admin/ping', () => {
    it('sans jeton → 401', async () => {
      await http().get('/api/admin/ping').expect(401);
    });

    it('joueur non administrateur → 403 avec un message clair', async () => {
      const joueur = await registerUser(t, 'joueur');
      const response = await http()
        .get('/api/admin/ping')
        .set('Authorization', `Bearer ${joueur.token}`)
        .expect(403);
      expect(response.body.message).toBe(
        'Cette action est réservée aux administrateurs',
      );
    });

    it('administrateur → 200', async () => {
      const chef = await registerUser(t, 'chef');
      await makeAdmin(t, chef.id);
      const response = await http()
        .get('/api/admin/ping')
        .set('Authorization', `Bearer ${chef.token}`)
        .expect(200);
      expect(response.body).toEqual({ status: 'ok' });
    });

    it('le rôle est relu en base : un admin rétrogradé reçoit 403 avec le même jeton', async () => {
      const ancien = await registerUser(t, 'ancien');
      await makeAdmin(t, ancien.id);
      await http()
        .get('/api/admin/ping')
        .set('Authorization', `Bearer ${ancien.token}`)
        .expect(200);

      await t.prisma.user.update({
        where: { id: ancien.id },
        data: { isAdmin: false },
      });
      await http()
        .get('/api/admin/ping')
        .set('Authorization', `Bearer ${ancien.token}`)
        .expect(403);
    });

    it("un isAdmin envoyé dans la requête n'ouvre pas la route", async () => {
      const tricheur = await registerUser(t, 'tricheur');
      await http()
        .get('/api/admin/ping?isAdmin=true')
        .set('Authorization', `Bearer ${tricheur.token}`)
        .set('X-Is-Admin', 'true')
        .expect(403);
    });
  });
});
