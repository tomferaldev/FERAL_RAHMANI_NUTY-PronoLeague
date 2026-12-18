import { useEffect, useRef, useState } from 'react';
import { useAuth } from './auth/AuthContext';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { Navbar } from './components/Navbar';
import type { PageId } from './components/Navbar';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { LeaguesPage } from './pages/LeaguesPage';
import { MatchesPage } from './pages/MatchesPage';
import { ProfilePage } from './pages/ProfilePage';

/** Pages de l'application connectée : les issues suivantes remplissent ces composants. */
const PAGE_COMPONENTS: Record<PageId, () => React.JSX.Element> = {
  matches: MatchesPage,
  leagues: LeaguesPage,
  profile: ProfilePage,
  admin: AdminPage,
};

const PAGE_TITLES: Record<PageId, string> = {
  matches: 'Matchs',
  leagues: 'Ligues',
  profile: 'Profil',
  admin: 'Administration',
};

const APP_NAME = 'PronoLeague';
const DEFAULT_PAGE: PageId = 'matches';

/**
 * Application connectée. Démontée à la déconnexion : la page courante repart donc
 * de `matches` pour le compte suivant, sans effet de bord.
 */
function AuthenticatedApp({ isAdmin }: { isAdmin: boolean }) {
  const [page, setPage] = useState<PageId>(DEFAULT_PAGE);
  const mainRef = useRef<HTMLElement>(null);
  const isFirstRender = useRef(true);
  const currentPage = page === 'admin' && !isAdmin ? DEFAULT_PAGE : page;
  const Page = PAGE_COMPONENTS[currentPage];

  useEffect(() => {
    document.title = `${PAGE_TITLES[currentPage]} · ${APP_NAME}`;
    return () => {
      document.title = APP_NAME;
    };
  }, [currentPage]);

  // Focus sur le contenu à chaque changement de page (pas au premier affichage).
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current?.focus();
  }, [currentPage]);

  return (
    <>
      <Navbar current={currentPage} onNavigate={setPage} />
      <main className="content" ref={mainRef} tabIndex={-1}>
        <Page />
      </main>
    </>
  );
}

export default function App() {
  const { status, user, retry } = useAuth();

  if (status === 'loading') {
    return (
      <main className="center-screen">
        <p role="status">Chargement…</p>
      </main>
    );
  }

  if (status === 'unreachable') {
    return (
      <main className="center-screen">
        <Card className="auth__card">
          <h1>API injoignable</h1>
          <p>
            Le serveur ne répond pas (ou a rencontré une erreur). Lance « npm
            run dev » à la racine du projet.
          </p>
          <Button onClick={retry}>Réessayer</Button>
        </Card>
      </main>
    );
  }

  if (status === 'anonymous' || !user) return <AuthPage />;
  return <AuthenticatedApp isAdmin={user.isAdmin} />;
}
