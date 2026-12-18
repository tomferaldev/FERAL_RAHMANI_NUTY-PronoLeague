import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Charge le fichier .env situé à la racine du dépôt (s'il existe).
 * Les scripts npm tournent dans apps/api : la racine est donc deux niveaux au-dessus.
 */
export function loadRootEnv(): void {
  const rootEnv = resolve(import.meta.dirname, '../../../../.env');
  if (existsSync(rootEnv)) {
    process.loadEnvFile(rootEnv);
  }
}

export const DEFAULT_DATABASE_URL = 'file:./data/pronoleague.db';
