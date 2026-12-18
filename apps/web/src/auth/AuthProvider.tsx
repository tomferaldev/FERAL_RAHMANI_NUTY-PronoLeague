import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ApiError,
  clearToken,
  fetchCurrentUser,
  getToken,
  loginRequest,
  onUnauthorized,
  registerRequest,
  setToken,
} from '../api/client';
import type { AuthResponse, AuthUser, Credentials } from '../api/client';
import { AuthContext } from './AuthContext';
import type { AuthContextValue, SessionStatus } from './AuthContext';

/**
 * Porte la session : jeton en localStorage (géré par `api/client.ts`), utilisateur courant,
 * revalidation au démarrage via GET /api/me, retour à la connexion sur 401.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>(
    getToken() ? 'loading' : 'anonymous',
  );
  const [user, setUser] = useState<AuthUser | null>(null);
  const [attempt, setAttempt] = useState(0);

  const endSession = useCallback(() => {
    clearToken();
    setUser(null);
    setStatus('anonymous');
  }, []);

  useEffect(() => onUnauthorized(endSession), [endSession]);

  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    fetchCurrentUser()
      .then((currentUser) => {
        if (cancelled) return;
        setUser(currentUser);
        setStatus('authenticated');
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (
          error instanceof ApiError &&
          (error.isUnreachable || error.isServerError)
        ) {
          setStatus('unreachable');
        } else {
          endSession();
        }
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, endSession]);

  const startSession = useCallback((response: AuthResponse) => {
    setToken(response.token);
    setUser(response.user);
    setStatus('authenticated');
  }, []);

  const login = useCallback(
    async (credentials: Credentials) =>
      startSession(await loginRequest(credentials)),
    [startSession],
  );

  const register = useCallback(
    async (credentials: Credentials) =>
      startSession(await registerRequest(credentials)),
    [startSession],
  );

  const retry = useCallback(() => {
    setStatus('loading');
    setAttempt((count) => count + 1);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, login, register, logout: endSession, retry }),
    [status, user, login, register, endSession, retry],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
