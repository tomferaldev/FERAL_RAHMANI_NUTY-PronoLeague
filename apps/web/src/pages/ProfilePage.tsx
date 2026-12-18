import { useAuth } from '../auth/AuthContext';
import { PlaceholderPage } from '../components/PlaceholderPage';

export function ProfilePage() {
  const { user } = useAuth();
  return (
    <PlaceholderPage title="Profil" emoji="🎮">
      <p>
        Connecté en tant que <strong>{user?.username}</strong>. Ton niveau, ton
        XP et tes badges arrivent bientôt.
      </p>
    </PlaceholderPage>
  );
}
