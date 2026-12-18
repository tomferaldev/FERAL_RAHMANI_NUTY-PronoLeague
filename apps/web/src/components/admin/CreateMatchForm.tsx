import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { createMatch } from '../../api/admin';
import { ApiError } from '../../api/client';
import { Button } from '../Button';
import { Card } from '../Card';
import { ErrorMessage } from '../ErrorMessage';
import { Field } from '../Field';

const TEAM_MAX_LENGTH = 40;
const TEAM_HINT = '1 à 40 caractères.';
const KICKOFF_HINT = 'Heure de ton navigateur, enregistrée en UTC.';
const INVALID_DATE_MESSAGE = "Date et heure du coup d'envoi invalides.";
const UNEXPECTED_ERROR_MESSAGE = 'Une erreur inattendue est survenue.';

/**
 * Convertit la valeur d'un `datetime-local` (heure locale, sans fuseau) en ISO 8601 UTC.
 * Renvoie `null` si la valeur n'est pas une date.
 */
function toUtcIsoString(localValue: string): string | null {
  const instant = new Date(localValue);
  return Number.isNaN(instant.getTime()) ? null : instant.toISOString();
}

interface CreateMatchFormProps {
  /** Appelé après une création réussie : la liste des matchs doit être rechargée. */
  onCreated: () => void;
}

export function CreateMatchForm({ onCreated }: CreateMatchFormProps) {
  const errorId = useId();
  const titleId = useId();
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [localKickoff, setLocalKickoff] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const kickoffAt = toUtcIsoString(localKickoff);
    if (kickoffAt === null) {
      setError(INVALID_DATE_MESSAGE);
      return;
    }
    setSending(true);
    setError(null);
    setSuccess(null);
    try {
      const created = await createMatch({ homeTeam, awayTeam, kickoffAt });
      setHomeTeam('');
      setAwayTeam('');
      setLocalKickoff('');
      setSuccess(`Match créé : ${created.homeTeam} – ${created.awayTeam}.`);
      onCreated();
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : UNEXPECTED_ERROR_MESSAGE,
      );
    } finally {
      setSending(false);
    }
  }

  const fieldErrorId = error ? errorId : undefined;

  return (
    <Card>
      <section aria-labelledby={titleId}>
        <h2 id={titleId}>Créer un match</h2>
        <form onSubmit={handleSubmit}>
          <Field
            label="Équipe à domicile"
            name="homeTeam"
            required
            maxLength={TEAM_MAX_LENGTH}
            hint={TEAM_HINT}
            errorId={fieldErrorId}
            value={homeTeam}
            onChange={(event) => setHomeTeam(event.target.value)}
          />
          <Field
            label="Équipe à l'extérieur"
            name="awayTeam"
            required
            maxLength={TEAM_MAX_LENGTH}
            hint={TEAM_HINT}
            errorId={fieldErrorId}
            value={awayTeam}
            onChange={(event) => setAwayTeam(event.target.value)}
          />
          <Field
            label="Date et heure du coup d'envoi"
            name="kickoffAt"
            type="datetime-local"
            required
            hint={KICKOFF_HINT}
            errorId={fieldErrorId}
            value={localKickoff}
            onChange={(event) => setLocalKickoff(event.target.value)}
          />
          <ErrorMessage id={errorId} message={error} />
          <div role="status">
            {success && <p className="field__hint">{success}</p>}
          </div>
          <Button type="submit" busy={sending}>
            {sending ? 'Création…' : 'Créer le match'}
          </Button>
        </form>
      </section>
    </Card>
  );
}
