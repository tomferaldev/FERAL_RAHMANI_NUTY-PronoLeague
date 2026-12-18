/**
 * Point d'entrée UNIQUE du front vers l'API : tous les appels passent par ici.
 * Le front n'applique aucune règle métier (R1-R8) : il affiche ce que l'API renvoie.
 */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
  const body: unknown =
    response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (body as { message?: string } | null)?.message ??
      `Erreur ${response.status}`;
    throw new ApiError(
      response.status,
      Array.isArray(message) ? message.join(', ') : message,
    );
  }
  return body as T;
}
