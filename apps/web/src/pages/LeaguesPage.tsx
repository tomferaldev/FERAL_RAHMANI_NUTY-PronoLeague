import { useState } from 'react';
import { fetchLeagues } from '../api/leagues';
import { CreateLeagueForm } from '../components/league/CreateLeagueForm';
import { JoinLeagueForm } from '../components/league/JoinLeagueForm';
import { LeagueDetailView } from '../components/league/LeagueDetailView';
import { LeagueList } from '../components/league/LeagueList';
import { LoadError } from '../components/league/LoadError';
import { useLoad } from '../components/league/useLoad';
import '../styles/matches.css';
import '../styles/leagues.css';

export function LeaguesPage() {
  const { state, retry, refresh } = useLoad(fetchLeagues);
  const [openLeagueId, setOpenLeagueId] = useState<number | null>(null);

  if (openLeagueId !== null) {
    return (
      <LeagueDetailView
        leagueId={openLeagueId}
        onBack={() => setOpenLeagueId(null)}
      />
    );
  }

  return (
    <section className="page">
      <h1>
        <span aria-hidden="true">🏆 </span>
        Ligues
      </h1>
      {state.kind === 'loading' && <p role="status">Chargement des ligues…</p>}
      {state.kind === 'error' && (
        <LoadError message={state.message} onRetry={() => void retry()} />
      )}
      {state.kind === 'ready' && (
        <LeagueList leagues={state.data} onOpen={setOpenLeagueId} />
      )}
      <div className="league-forms">
        <CreateLeagueForm onCreated={() => void refresh()} />
        <JoinLeagueForm onJoined={() => void refresh()} />
      </div>
    </section>
  );
}
