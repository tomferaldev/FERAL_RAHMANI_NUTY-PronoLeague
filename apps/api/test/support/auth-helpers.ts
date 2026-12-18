import request from 'supertest';
import type { TestApp } from './test-app.js';

export const DEFAULT_TEST_PASSWORD = 'motdepasse-de-test';

export interface RegisteredUser {
  id: number;
  username: string;
  token: string;
}

/** Inscrit un joueur par la vraie route POST /api/auth/register et renvoie son id et son jeton. */
export async function registerUser(
  t: TestApp,
  username: string,
  password: string = DEFAULT_TEST_PASSWORD,
): Promise<RegisteredUser> {
  const response = await request(t.app.getHttpServer())
    .post('/api/auth/register')
    .send({ username, password })
    .expect(201);
  const body = response.body as {
    token: string;
    user: { id: number; username: string };
  };
  return { id: body.user.id, username: body.user.username, token: body.token };
}

/** Donne le rôle administrateur à un joueur, directement en base (pas de route publique pour ça). */
export async function makeAdmin(t: TestApp, userId: number): Promise<void> {
  await t.prisma.user.update({
    where: { id: userId },
    data: { isAdmin: true },
  });
}
