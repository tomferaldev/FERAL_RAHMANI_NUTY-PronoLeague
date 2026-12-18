import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { joinLeague } from '../../api/leagues';
import { ApiError } from '../../api/client';
import { Button } from '../Button';
import { Card } from '../Card';
import { ErrorMessage } from '../ErrorMessage';
import { Field } from '../Field';

const CODE_HINT = 'Le code à 6 caractères donné par le créateur de la ligue.';
const UNEXPECTED_ERROR_MESSAGE = 'Une erreur inattendue est survenue.';

interface JoinLeagueFormProps {
  /** Appelé après une adhésion réussie : la liste des ligues doit être rechargée. */
  onJoined: () => void;
}

export function JoinLeagueForm({ onJoined }: JoinLeagueFormProps) {
  const errorId = useId();
  const titleId = useId();
  const [inviteCode, setInviteCode] = useState('');
  const [joinedName, setJoinedName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError(null);
    setJoinedName(null);
    try {
      const league = await joinLeague(inviteCode);
      setJoinedName(league.name);
      setInviteCode('');
      onJoined();
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : UNEXPECTED_ERROR_MESSAGE,
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <Card>
      <section aria-labelledby={titleId}>
        <h2 id={titleId}>Rejoindre une ligue</h2>
        <form onSubmit={handleSubmit}>
          <Field
            label="Code d'invitation"
            name="inviteCode"
            required
            autoComplete="off"
            hint={CODE_HINT}
            errorId={error ? errorId : undefined}
            value={inviteCode}
            onChange={(event) => setInviteCode(event.target.value)}
          />
          <ErrorMessage id={errorId} message={error} />
          <div role="status">
            {joinedName && (
              <p className="field__hint">Tu as rejoint « {joinedName} ».</p>
            )}
          </div>
          <Button type="submit" busy={sending}>
            {sending ? 'Envoi…' : 'Rejoindre'}
          </Button>
        </form>
      </section>
    </Card>
  );
}
