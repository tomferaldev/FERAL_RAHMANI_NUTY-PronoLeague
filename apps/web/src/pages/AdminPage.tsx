import { useCallback, useEffect, useId, useState } from 'react';
import { ApiError } from '../api/client';
import { fetchMatches } from '../api/matches';
import type { MatchStatus, MatchView } from '../api/matches';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CreateMatchForm } from '../components/admin/CreateMatchForm';
import { MatchResultForm } from '../components/admin/MatchResultForm';
import { ErrorMessage } from '../components/ErrorMessage';
import { formatKickoff, formatScore } from '../components/match/format';
import '../styles/admin.css';

const STATUS_LABELS: Record<MatchStatus, string> = {
  upcoming: 'À venir',
  locked: 'Coup d’envoi passé, résultat à saisir',
  finished: 'Terminé',
};
const LOAD_ERROR_MESSAGE = 'Impossible de charger la liste des matchs.';

function describeMatch(match: MatchView): string {
  const scoreText = match.result ? ` · ${formatScore(match.result)}` : '';
  return `${formatKickoff(match.kickoffAt)} · ${STATUS_LABELS[match.status]}${scoreText}`;
}

interface MatchItemProps {
  match: MatchView;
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
  const [matches, setMatches] = useState<MatchView[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  // Incrémenté pour recharger la liste (création, saisie, « Actualiser », « Réessayer »).
  const [revision, setRevision] = useState(0);
  const reloadMatches = useCallback(
    () => setRevision((count) => count + 1),
    [],
  );

  useEffect(() => {
    let ignored = false;
    async function load() {
      try {
        const loaded = await fetchMatches();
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
        <div className="admin__list-header">
          <h2 id={listTitleId}>Matchs et résultats</h2>
          <Button variant="ghost" onClick={reloadMatches}>
            Actualiser
          </Button>
        </div>
        {loadError && (
          <Card>
            <ErrorMessage message={loadError} />
            <Button onClick={reloadMatches}>Réessayer</Button>
          </Card>
        )}
        {matches === null && !loadError && <p role="status">Chargement…</p>}
        {matches?.length === 0 && <p>Aucun match pour le moment.</p>}
        {matches && matches.length > 0 && (
          <ul className="match-list">
            {matches.map((match) => (
              <MatchItem key={match.id} match={match} onSaved={reloadMatches} />
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
