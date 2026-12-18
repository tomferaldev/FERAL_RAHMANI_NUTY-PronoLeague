import { useAuth } from '../auth/AuthContext';
import { Button } from './Button';

export type PageId = 'matches' | 'leagues' | 'profile' | 'admin';

const PAGES: { id: PageId; label: string; adminOnly?: boolean }[] = [
  { id: 'matches', label: 'Matchs' },
  { id: 'leagues', label: 'Ligues' },
  { id: 'profile', label: 'Profil' },
  { id: 'admin', label: 'Admin', adminOnly: true },
];

interface NavbarProps {
  current: PageId;
  onNavigate: (page: PageId) => void;
}

/** L'onglet Admin n'est qu'un confort d'affichage : l'API reste la vraie protection. */
export function Navbar({ current, onNavigate }: NavbarProps) {
  const { user, logout } = useAuth();
  return (
    <header className="navbar">
      <span className="navbar__brand">⚽ PronoLeague</span>
      <nav aria-label="Navigation principale" className="navbar__links">
        {PAGES.filter((page) => !page.adminOnly || user?.isAdmin).map(
          (page) => (
            <button
              key={page.id}
              type="button"
              className="navbar__link"
              aria-current={page.id === current ? 'page' : undefined}
              onClick={() => onNavigate(page.id)}
            >
              {page.label}
            </button>
          ),
        )}
      </nav>
      <div className="navbar__user">
        <span className="navbar__username">{user?.username}</span>
        <Button variant="ghost" onClick={logout}>
          Déconnexion
        </Button>
      </div>
    </header>
  );
}
