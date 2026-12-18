/**
 * Point d'entrée UNIQUE du front vers l'API : tous les appels passent par ici.
 * Le front n'applique aucune règle métier (R1-R8) : il affiche ce que l'API renvoie.
 */
const TOKEN_STORAGE_KEY = 'pronoleague.token';
const MESSAGE_API_UNREACHABLE =
  'API injoignable : vérifie que le serveur est lancé (npm run dev à la racine).';
const MESSAGE_SERVER_ERROR =
  'Le serveur a rencontré une erreur, réessaie dans un instant.';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }

  /** Vrai si l'API n'a pas répondu du tout (réseau coupé, serveur arrêté). */
  get isUnreachable(): boolean {
    return this.status === 0;
  }

  /** Vrai si l'API a répondu par une erreur serveur (5xx). */
  get isServerError(): boolean {
    return this.status >= 500;
  }
}

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

/**
 * Enregistre la fonction appelée quand l'API répond 401 à une requête portant un jeton
 * (session expirée ou invalide). Renvoie une fonction de désinscription.
 */
export function onUnauthorized(handler: UnauthorizedHandler): () => void {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null;
  };
}

/** Message d'erreur de l'API tel quel (Nest renvoie une chaîne ou un tableau de chaînes). */
function extractMessage(status: number, body: unknown): string {
  const message = (body as { message?: string | string[] } | null)?.message;
  if (Array.isArray(message)) return message.join(' · ');
  if (typeof message === 'string') return message;
  return status >= 500 ? MESSAGE_SERVER_ERROR : `Erreur ${status}`;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers = new Headers(init.headers);
  if (
    init.body !== undefined &&
    init.body !== null &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);
  let response: Response;
  try {
    response = await fetch(`/api${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, MESSAGE_API_UNREACHABLE);
  }
  const body: unknown =
    response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) unauthorizedHandler?.();
    throw new ApiError(response.status, extractMessage(response.status, body));
  }
  return body as T;
}

export interface AuthUser {
  id: number;
  username: string;
  isAdmin: boolean;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface Credentials {
  username: string;
  password: string;
}

export function registerRequest(credentials: Credentials) {
  return apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function loginRequest(credentials: Credentials) {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function fetchCurrentUser() {
  return apiFetch<AuthUser>('/me');
}
