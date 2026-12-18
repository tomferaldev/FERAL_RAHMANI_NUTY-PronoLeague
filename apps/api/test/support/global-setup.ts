import { execSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

export const TEST_DB_DIR = resolve(import.meta.dirname, '../.tmp');
export const TEMPLATE_DB = resolve(TEST_DB_DIR, 'template.db');

/** Une fois avant tous les tests e2e : crée une base modèle avec toutes les migrations. */
export default function setup(): () => void {
  rmSync(TEST_DB_DIR, { recursive: true, force: true });
  mkdirSync(TEST_DB_DIR, { recursive: true });
  execSync('npx prisma migrate deploy', {
    cwd: resolve(import.meta.dirname, '../..'),
    env: { ...process.env, DATABASE_URL: `file:${TEMPLATE_DB}` },
    stdio: 'ignore',
  });
  return () => rmSync(TEST_DB_DIR, { recursive: true, force: true });
}
