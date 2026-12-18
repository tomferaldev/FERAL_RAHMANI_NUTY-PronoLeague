import type { PasswordHasher } from '@nestjs/authentication';
import type { PrismaClient } from '../generated/prisma/client.js';
import type { AdminCredentials } from './admin-credentials.js';
import { buildDemoMatches } from './demo-matches.js';

export type SeedAdminOutcome = 'created' | 'promoted' | 'unchanged';

/**
 * Crée l'administrateur. Idempotent. Un compte existant du même pseudo n'est
 * promu que si son mot de passe est CELUI de ADMIN_PASSWORD : sinon quelqu'un
 * qui s'inscrirait sous ce pseudo avant le seed deviendrait admin. Le seed
 * échoue alors sans rien modifier. Le mot de passe d'un compte existant n'est jamais écrasé.
 */
export async function seedAdmin(
  prisma: PrismaClient,
  hasher: PasswordHasher,
  { username, password }: AdminCredentials,
): Promise<SeedAdminOutcome> {
  const existing = await prisma.user.findUnique({ where: { username } });
  if (!existing) {
    await prisma.user.create({
      data: {
        username,
        passwordHash: await hasher.hash(password),
        isAdmin: true,
      },
    });
    return 'created';
  }
  if (!(await hasher.verify(password, existing.passwordHash))) {
    throw new Error(
      `Un compte « ${username} » existe déjà avec un autre mot de passe : choisissez un autre ADMIN_USERNAME dans .env.`,
    );
  }
  if (existing.isAdmin) return 'unchanged';
  await prisma.user.update({ where: { username }, data: { isAdmin: true } });
  return 'promoted';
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
