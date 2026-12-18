import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Un seul fichier .env, à la racine du dépôt (les scripts npm tournent dans apps/api).
const ROOT_ENV = '../../.env';
if (existsSync(ROOT_ENV)) process.loadEnvFile(ROOT_ENV);

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL ?? 'file:./data/pronoleague.db' },
});
