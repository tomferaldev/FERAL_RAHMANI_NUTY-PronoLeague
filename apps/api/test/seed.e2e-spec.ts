import request from 'supertest';
import { PasswordHasher } from '@nestjs/authentication';
import { seedAdmin, seedDemoMatches } from '../src/seed/seed.js';
import { createTestApp, TestApp } from './support/test-app.js';

describe('Seed (administrateur + matchs de démo)', () => {
  let t: TestApp;
  const hasher = new PasswordHasher({ logN: 10 });
  const credentials = { username: 'chef-seed', password: 'mot-de-passe-seed' };
  const now = new Date('2026-06-01T12:00:00Z');

  beforeAll(async () => {
    t = await createTestApp();
  });

  afterAll(async () => {
    await t.close();
  });

  it("crée l'administrateur : il peut se connecter par l'API et passe le guard admin", async () => {
    await seedAdmin(t.prisma, hasher, credentials);

    const login = await request(t.app.getHttpServer())
      .post('/api/auth/login')
      .send(credentials)
      .expect(200);
    expect(login.body.user.isAdmin).toBe(true);
    await request(t.app.getHttpServer())
      .get('/api/admin/ping')
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(200);
  });

  it('relancé deux fois, le seed ne duplique ni admin ni matchs', async () => {
    await seedAdmin(t.prisma, hasher, credentials);
    await seedDemoMatches(t.prisma, now);
    const matchesAfterFirstRun = await t.prisma.match.count();
    await seedAdmin(t.prisma, hasher, credentials);
    await seedDemoMatches(t.prisma, now);

    expect(await t.prisma.match.count()).toBe(matchesAfterFirstRun);
    expect(matchesAfterFirstRun).toBe(10);
    expect(
      await t.prisma.user.count({ where: { username: credentials.username } }),
    ).toBe(1);
  });

  it('une relance ne réécrit pas le mot de passe ni les résultats déjà saisis', async () => {
    await t.prisma.match.updateMany({
      where: { homeScore: null, kickoffAt: { lt: now } },
      data: { homeScore: 4, awayScore: 4 },
    });
    await seedAdmin(t.prisma, hasher, credentials);
    await seedDemoMatches(t.prisma, now);

    await request(t.app.getHttpServer())
      .post('/api/auth/login')
      .send(credentials)
      .expect(200);
    expect(await t.prisma.match.count({ where: { homeScore: 4 } })).toBe(2);
  });

  it('un compte existant du même pseudo ET du même mot de passe devient administrateur', async () => {
    await t.prisma.user.create({
      data: {
        username: 'ancien-joueur',
        passwordHash: await hasher.hash('motdepasse'),
      },
    });
    await seedAdmin(t.prisma, hasher, {
      username: 'ancien-joueur',
      password: 'motdepasse',
    });
    const user = await t.prisma.user.findUniqueOrThrow({
      where: { username: 'ancien-joueur' },
    });
    expect(user.isAdmin).toBe(true);
  });

  it("un compte existant avec un autre mot de passe n'est PAS promu : le seed échoue et ne modifie rien", async () => {
    const hash = await hasher.hash('mot-de-passe-du-squatteur');
    await t.prisma.user.create({
      data: { username: 'squatteur', passwordHash: hash },
    });

    await expect(
      seedAdmin(t.prisma, hasher, {
        username: 'squatteur',
        password: 'mot-de-passe-admin',
      }),
    ).rejects.toThrow(/squatteur.*autre mot de passe.*ADMIN_USERNAME/);

    const user = await t.prisma.user.findUniqueOrThrow({
      where: { username: 'squatteur' },
    });
    expect(user.isAdmin).toBe(false);
    expect(user.passwordHash).toBe(hash);
  });
});
