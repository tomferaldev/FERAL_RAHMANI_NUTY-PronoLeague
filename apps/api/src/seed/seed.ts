import type { PasswordHasher } from '@nestjs/authentication';
import type { PrismaClient } from '../generated/prisma/client.js';
import type { AdminCredentials } from './admin-credentials.js';
import { buildDemoMatches } from './demo-matches.js';

/**
 * Crée l'administrateur, ou promeut le compte du même pseudo. Idempotent :
 * un compte existant garde son mot de passe (le seed ne l'écrase jamais).
 */
export async function seedAdmin(
  prisma: PrismaClient,
  hasher: PasswordHasher,
  { username, password }: AdminCredentials,
): Promise<void> {
  await prisma.user.upsert({
    where: { username },
    update: { isAdmin: true },
    create: {
      username,
      passwordHash: await hasher.hash(password),
      isAdmin: true,
    },
  });
}

/**
 * Crée les matchs de démo absents (clé : équipe domicile + équipe extérieure).
 * Idempotent : un match déjà présent n'est ni dupliqué ni modifié (son résultat reste).
 * Renvoie le nombre de matchs créés.
 */
export async function seedDemoMatches(
  prisma: PrismaClient,
  now: Date,
): Promise<number> {
  let created = 0;
  for (const match of buildDemoMatches(now)) {
    const { homeTeam, awayTeam } = match;
    const existing = await prisma.match.findFirst({
      where: { homeTeam, awayTeam },
    });
    if (existing) continue;
    await prisma.match.create({ data: match });
    created += 1;
  }
  return created;
}
