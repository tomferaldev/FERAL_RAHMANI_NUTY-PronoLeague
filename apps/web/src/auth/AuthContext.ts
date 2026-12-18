import { createContext, useContext } from 'react';
import type { AuthUser, Credentials } from '../api/client';

export type SessionStatus =
  'loading' | 'anonymous' | 'authenticated' | 'unreachable';

export interface AuthContextValue {
  status: SessionStatus;
  /** Utilisateur connecté, `null` sinon. */
  user: AuthUser | null;
  login: (credentials: Credentials) => Promise<void>;
  register: (credentials: Credentials) => Promise<void>;
  logout: () => void;
  /** Relance la vérification de la session (utile quand l'API était injoignable). */
  retry: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth doit être utilisé dans <AuthProvider>.');
  return value;
}
