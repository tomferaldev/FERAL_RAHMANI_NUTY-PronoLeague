/** HS256 exige une clé d'au moins 32 octets (taille du hash SHA-256). */
export const MIN_AUTH_SECRET_BYTES = 32;

/**
 * Lit AUTH_SECRET et refuse de continuer s'il est absent ou trop court :
 * l'API ne doit jamais démarrer avec un secret faible.
 */
export function readAuthSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.AUTH_SECRET;
  if (!secret) {
    throw new Error(
      'AUTH_SECRET est absent : ajoutez-le dans le fichier .env (voir .env.example).',
    );
  }
  if (Buffer.byteLength(secret, 'utf8') < MIN_AUTH_SECRET_BYTES) {
    throw new Error(
      `AUTH_SECRET doit faire au moins ${MIN_AUTH_SECRET_BYTES} octets (voir README > Configuration).`,
    );
  }
  return secret;
}
