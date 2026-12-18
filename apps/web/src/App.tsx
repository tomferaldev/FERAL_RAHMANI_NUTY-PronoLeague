import { useEffect, useState } from 'react';
import { apiFetch } from './api/client';

type ApiState = 'checking' | 'ok' | 'down';

/**
 * Écran d'accueil provisoire du socle : vérifie que le front joint l'API.
 * Le lot « Front & jeu » le remplacera par l'application (connexion, matchs, ligues…).
 */
export default function App() {
  const [apiState, setApiState] = useState<ApiState>('checking');

  useEffect(() => {
    apiFetch<{ status: string }>('/health')
      .then(() => setApiState('ok'))
      .catch(() => setApiState('down'));
  }, []);

  return (
    <main className="home">
      <h1>⚽ PronoLeague</h1>
      <p>Pronostique, défie tes amis, grimpe au classement.</p>
      <p className={`api-status api-status--${apiState}`}>
        {apiState === 'checking' && 'Connexion à l’API…'}
        {apiState === 'ok' && 'API connectée ✅'}
        {apiState === 'down' &&
          'API injoignable ❌ — lance « npm run dev » à la racine'}
      </p>
    </main>
  );
}
