import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { createLeague } from '../../api/leagues';
import type { League } from '../../api/leagues';
import { ApiError } from '../../api/client';
import { Button } from '../Button';
import { Card } from '../Card';
import { ErrorMessage } from '../ErrorMessage';
import { Field } from '../Field';
import { InviteCode } from './InviteCode';

const NAME_MAX_LENGTH = 40;
const NAME_HINT = '1 à 40 caractères.';
const UNEXPECTED_ERROR_MESSAGE = 'Une erreur inattendue est survenue.';

interface CreateLeagueFormProps {
  /** Appelé après une création réussie : la liste des ligues doit être rechargée. */
  onCreated: () => void;
}

export function CreateLeagueForm({ onCreated }: CreateLeagueFormProps) {
  const errorId = useId();
  const titleId = useId();
  const [name, setName] = useState('');
  const [created, setCreated] = useState<League | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      setCreated(await createLeague(name));
      setName('');
      onCreated();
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
        <h2 id={titleId}>Créer une ligue</h2>
        <form onSubmit={handleSubmit}>
          <Field
            label="Nom de la ligue"
            name="leagueName"
            required
            maxLength={NAME_MAX_LENGTH}
            hint={NAME_HINT}
            errorId={error ? errorId : undefined}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <ErrorMessage id={errorId} message={error} />
          <Button type="submit" busy={sending}>
            {sending ? 'Création…' : 'Créer la ligue'}
          </Button>
        </form>
        {created && (
          <div className="league-created">
            <p role="status">
              Ligue « {created.name} » créée. Partage ce code avec tes amis :
            </p>
            <InviteCode code={created.inviteCode} />
          </div>
        )}
      </section>
    </Card>
  );
}
