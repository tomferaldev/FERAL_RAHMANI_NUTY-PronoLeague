import type { LeagueSummary } from '../../api/leagues';
import { Button } from '../Button';
import { Card } from '../Card';
import { formatPlural } from './plural';

interface LeagueListProps {
  leagues: LeagueSummary[];
  onOpen: (leagueId: number) => void;
}

export function LeagueList({ leagues, onOpen }: LeagueListProps) {
  if (leagues.length === 0) {
    return (
      <Card>Tu n'as pas encore de ligue : crée-en une ou rejoins-en une.</Card>
    );
  }
  return (
    <ul className="match-list">
      {leagues.map((league) => (
        <li key={league.id}>
          <Card className="league-row">
            <div>
              <h3 className="league-match__teams">{league.name}</h3>
              <p className="match-card__kickoff">
                {formatPlural(league.memberCount, 'membre', 'membres')}
              </p>
            </div>
            <Button
              aria-label={`Ouvrir la ligue ${league.name}`}
              onClick={() => onOpen(league.id)}
            >
              Classement
            </Button>
          </Card>
        </li>
      ))}
    </ul>
  );
}
