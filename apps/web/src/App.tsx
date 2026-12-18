import { useState } from 'react';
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

export default function App() {
  const { status, user, retry } = useAuth();
  const [page, setPage] = useState<PageId>('matches');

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
            Le serveur ne répond pas. Lance « npm run dev » à la racine du
            projet.
          </p>
          <Button onClick={retry}>Réessayer</Button>
        </Card>
      </main>
    );
  }

  if (status === 'anonymous' || !user) return <AuthPage />;

  const currentPage = page === 'admin' && !user.isAdmin ? 'matches' : page;
  const Page = PAGE_COMPONENTS[currentPage];
  return (
    <>
      <Navbar current={currentPage} onNavigate={setPage} />
      <main className="content">
        <Page />
      </main>
    </>
  );
}
