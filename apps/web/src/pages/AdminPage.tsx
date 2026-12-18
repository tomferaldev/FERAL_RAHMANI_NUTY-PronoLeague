import { useCallback, useEffect, useId, useState } from 'react';
import { fetchAdminMatches } from '../api/admin';
import type { AdminMatch, MatchStatus } from '../api/admin';
import { ApiError } from '../api/client';
import { Card } from '../components/Card';
import { CreateMatchForm } from '../components/admin/CreateMatchForm';
import { MatchResultForm } from '../components/admin/MatchResultForm';
import { ErrorMessage } from '../components/ErrorMessage';

const STATUS_LABELS: Record<MatchStatus, string> = {
  upcoming: 'À venir',
  locked: 'Coup d’envoi passé, résultat à saisir',
  finished: 'Terminé',
};
const LOAD_ERROR_MESSAGE = 'Impossible de charger la liste des matchs.';

function formatKickoff(kickoffAt: string): string {
  return new Date(kickoffAt).toLocaleString('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function describeMatch(match: AdminMatch): string {
  const scoreText = match.result
    ? ` · ${match.result.homeScore} – ${match.result.awayScore}`
    : '';
  return `${formatKickoff(match.kickoffAt)} · ${STATUS_LABELS[match.status]}${scoreText}`;
}

interface MatchItemProps {
  match: AdminMatch;
  onSaved: () => void;
}

function MatchItem({ match, onSaved }: MatchItemProps) {
  return (
    <li>
      <Card>
        <h3>
          {match.homeTeam} – {match.awayTeam}
        </h3>
        <p className="field__hint">{describeMatch(match)}</p>
        <MatchResultForm match={match} onSaved={onSaved} />
      </Card>
    </li>
  );
}

export function AdminPage() {
  const listTitleId = useId();
  const [matches, setMatches] = useState<AdminMatch[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  // Incrémenté pour recharger la liste (après une création ou une saisie de résultat).
  const [revision, setRevision] = useState(0);
  const reloadMatches = useCallback(
    () => setRevision((count) => count + 1),
    [],
  );

  useEffect(() => {
    let ignored = false;
    async function load() {
      try {
        const loaded = await fetchAdminMatches();
        if (ignored) return;
        setMatches(loaded);
        setLoadError(null);
      } catch (caught) {
        if (ignored) return;
        setLoadError(
          caught instanceof ApiError ? caught.message : LOAD_ERROR_MESSAGE,
        );
      }
    }
    void load();
    return () => {
      ignored = true;
    };
  }, [revision]);

  return (
    <section className="page">
      <h1>
        <span aria-hidden="true">🛠️ </span>
        Administration
      </h1>
      <CreateMatchForm onCreated={reloadMatches} />
      <section aria-labelledby={listTitleId}>
        <h2 id={listTitleId}>Matchs et résultats</h2>
        <ErrorMessage message={loadError} />
        {matches === null && !loadError && <p role="status">Chargement…</p>}
        {matches?.length === 0 && <p>Aucun match pour le moment.</p>}
        {matches && matches.length > 0 && (
          <ul>
            {matches.map((match) => (
              <MatchItem key={match.id} match={match} onSaved={reloadMatches} />
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
