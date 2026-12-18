import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { fetchMatches } from '../api/matches';
import type { MatchStatus, MatchView } from '../api/matches';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ErrorMessage } from '../components/ErrorMessage';
import { MatchCard } from '../components/match/MatchCard';
import '../styles/matches.css';

/** Sections affichées, dans l'ordre, d'après le statut renvoyé par l'API. */
const SECTIONS: { status: MatchStatus; title: string }[] = [
  { status: 'upcoming', title: 'À venir' },
  { status: 'locked', title: "Coup d'envoi passé" },
  { status: 'finished', title: 'Terminés' },
];

type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; matches: MatchView[] };

/** Charge les matchs ; une erreur de l'API devient un état affichable, jamais avalée. */
async function loadMatches(): Promise<LoadState> {
  try {
    return { kind: 'ready', matches: await fetchMatches() };
  } catch (caught) {
    const message =
      caught instanceof Error ? caught.message : 'Erreur inconnue';
    return { kind: 'error', message };
  }
}

export function MatchesPage() {
  const [state, setState] = useState<LoadState>({ kind: 'loading' });

  useEffect(() => {
    let cancelled = false;
    void loadMatches().then((loaded) => {
      if (!cancelled) setState(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Relit la liste sans écran de chargement (statuts recalculés par l'API). */
  async function refresh() {
    setState(await loadMatches());
  }

  async function retry() {
    setState({ kind: 'loading' });
    setState(await loadMatches());
  }

  const replaceMatch = useCallback((updated: MatchView) => {
    setState((current) =>
      current.kind === 'ready'
        ? {
            kind: 'ready',
            matches: current.matches.map((match) =>
              match.id === updated.id ? updated : match,
            ),
          }
        : current,
    );
  }, []);

  return (
    // reducedMotion="user" : les animations de mouvement sont coupées si le système
    // demande de réduire les animations (prefers-reduced-motion).
    <MotionConfig reducedMotion="user">
      <section className="page">
        <h1>
          <span aria-hidden="true">🏟️ </span>
          Matchs
        </h1>
        {state.kind === 'loading' && (
          <p role="status">Chargement des matchs…</p>
        )}
        {state.kind === 'error' && (
          <Card>
            <ErrorMessage message={state.message} />
            <Button onClick={() => void retry()}>Réessayer</Button>
          </Card>
        )}
        {state.kind === 'ready' && (
          <MatchSections
            matches={state.matches}
            onSaved={replaceMatch}
            onExpired={() => void refresh()}
          />
        )}
      </section>
    </MotionConfig>
  );
}

interface MatchSectionsProps {
  matches: MatchView[];
  onSaved: (match: MatchView) => void;
  onExpired: () => void;
}

function MatchSections({ matches, onSaved, onExpired }: MatchSectionsProps) {
  if (matches.length === 0) {
    return <Card>Aucun match pour le moment : reviens bientôt !</Card>;
  }
  return SECTIONS.map(({ status, title }) => {
    const sectionMatches = matches.filter((match) => match.status === status);
    if (sectionMatches.length === 0) return null;
    return (
      <section key={status} className="match-section" aria-label={title}>
        <h2 className="match-section__title">{title}</h2>
        <ul className="match-list">
          {sectionMatches.map((match) => (
            <li key={match.id}>
              <MatchCard
                match={match}
                onSaved={onSaved}
                onExpired={onExpired}
              />
            </li>
          ))}
        </ul>
      </section>
    );
  });
}
