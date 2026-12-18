/** Même minimum que l'inscription (voir RegisterDto). */
const MIN_PASSWORD_LENGTH = 8;
const PLACEHOLDER_PASSWORD = 'change-me';

export interface AdminCredentials {
  username: string;
  password: string;
}

/**
 * Lit le compte administrateur du seed dans l'environnement (.env).
 * Refuse le mot de passe factice de .env.example : on ne crée jamais un admin au mot de passe connu.
 */
export function readAdminCredentials(
  env: NodeJS.ProcessEnv = process.env,
): AdminCredentials {
  const username = env.ADMIN_USERNAME;
  const password = env.ADMIN_PASSWORD;
  if (!username) {
    throw new Error(
      'ADMIN_USERNAME est absent : ajoutez-le dans le fichier .env (voir .env.example).',
    );
  }
  if (!password) {
    throw new Error(
      'ADMIN_PASSWORD est absent : ajoutez-le dans le fichier .env (voir .env.example).',
    );
  }
  if (password === PLACEHOLDER_PASSWORD) {
    throw new Error(
      `ADMIN_PASSWORD vaut encore « ${PLACEHOLDER_PASSWORD} » : choisissez un vrai mot de passe dans .env.`,
    );
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `ADMIN_PASSWORD doit faire au moins ${MIN_PASSWORD_LENGTH} caractères.`,
    );
  }
  return { username, password };
}
