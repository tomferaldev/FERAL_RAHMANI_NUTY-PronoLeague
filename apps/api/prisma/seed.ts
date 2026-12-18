// Données initiales : `npm run setup` (ou `npm run db:seed -w @pronoleague/api`). Idempotent.
// Script hors de l'application : new Date() y est acceptable (pas de ClockService ici).
import { PasswordHasher } from '@nestjs/authentication';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { DEFAULT_DATABASE_URL, loadRootEnv } from '../src/config/env.js';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { readAdminCredentials } from '../src/seed/admin-credentials.js';
import { seedAdmin, seedDemoMatches } from '../src/seed/seed.js';

loadRootEnv();
const credentials = readAdminCredentials();
const prisma = new PrismaClient({
  adapter: new PrismaLibSql({
    url: process.env.DATABASE_URL ?? DEFAULT_DATABASE_URL,
  }),
});

try {
  // Même PasswordHasher (mêmes paramètres par défaut) que l'API : le hash est vérifiable à la connexion.
  const outcome = await seedAdmin(prisma, new PasswordHasher(), credentials);
  if (outcome === 'promoted') {
    console.log(
      `Le compte existant « ${credentials.username} » a été promu administrateur.`,
    );
  }
  const created = await seedDemoMatches(prisma, new Date());
  console.log(
    `Seed terminé : administrateur « ${credentials.username} » prêt, ${created} match(s) de démo créé(s).`,
  );
} finally {
  await prisma.$disconnect();
}
