import request from 'supertest';
import { registerUser } from '../support/auth-helpers.js';
import { createTestApp, TestApp } from '../support/test-app.js';

// Test de triche (AGENTS.md) : un joueur non administrateur ne peut pas saisir un résultat.
describe('Sécurité : saisie du résultat sans être administrateur', () => {
  let t: TestApp;
  const http = () => request(t.app.getHttpServer());

  beforeAll(async () => {
    t = await createTestApp('2026-06-03T12:00:00Z');
  });

  afterAll(async () => {
    await t.close();
  });

  it('403 pour un joueur connecté, et le résultat reste absent en base', async () => {
    const triche = await registerUser(t, 'tricheur');
    const match = await t.prisma.match.create({
      data: {
        homeTeam: 'Domicile',
        awayTeam: 'Exterieur',
        kickoffAt: new Date('2026-06-02T18:00:00Z'),
      },
    });

    await http()
      .put(`/api/admin/matches/${match.id}/result`)
      .set('Authorization', `Bearer ${triche.token}`)
      .send({ homeScore: 9, awayScore: 0 })
      .expect(403);

    const stored = await t.prisma.match.findUniqueOrThrow({
      where: { id: match.id },
    });
    expect(stored.homeScore).toBeNull();
    expect(stored.awayScore).toBeNull();
  });
});
