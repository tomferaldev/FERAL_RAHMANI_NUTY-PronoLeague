import { useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ErrorMessage } from '../components/ErrorMessage';
import { Field } from '../components/Field';

type Mode = 'login' | 'register';

/** Même règles que l'API, affichées pour le confort : l'API reste juge. */
const USERNAME_PATTERN = '[a-zA-Z0-9_\\-]{3,20}';
const USERNAME_HINT = '3 à 20 caractères : lettres, chiffres, _ ou -.';
const PASSWORD_MAX_LENGTH = 128;
const ERROR_ID = 'auth-error';
const PASSWORD_HINT = '8 caractères minimum.';

export function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const isRegister = mode === 'register';

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      await (isRegister ? register : login)({ username, password });
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'Une erreur inattendue est survenue.',
      );
      setSending(false);
    }
  }

  return (
    <main className="auth">
      <h1 className="auth__title">⚽ PronoLeague</h1>
      <p className="auth__tagline">
        Pronostique, défie tes amis, grimpe au classement.
      </p>
      <Card className="auth__card">
        <div
          role="group"
          aria-label="Connexion ou inscription"
          className="tabs"
        >
          {(['login', 'register'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              aria-pressed={mode === tab}
              className="tabs__tab"
              onClick={() => switchMode(tab)}
            >
              {tab === 'login' ? 'Connexion' : 'Inscription'}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="auth__form">
          <Field
            label="Pseudo"
            name="username"
            autoComplete="username"
            required
            pattern={isRegister ? USERNAME_PATTERN : undefined}
            title={isRegister ? USERNAME_HINT : undefined}
            hint={isRegister ? USERNAME_HINT : undefined}
            errorId={error ? ERROR_ID : undefined}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          <Field
            label="Mot de passe"
            name="password"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            required
            minLength={isRegister ? 8 : undefined}
            hint={isRegister ? PASSWORD_HINT : undefined}
            maxLength={PASSWORD_MAX_LENGTH}
            errorId={error ? ERROR_ID : undefined}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <ErrorMessage id={ERROR_ID} message={error} />
          <Button type="submit" busy={sending}>
            {sending
              ? 'Envoi…'
              : isRegister
                ? 'Créer mon compte'
                : 'Se connecter'}
          </Button>
        </form>
      </Card>
    </main>
  );
}
