import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { saveMatchResult } from '../../api/admin';
import { ApiError } from '../../api/client';
import type { MatchView } from '../../api/matches';
import { Button } from '../Button';
import { ErrorMessage } from '../ErrorMessage';
import { Field } from '../Field';

const SCORE_MIN = 0;
const SCORE_MAX = 99;
const SCORE_HINT = 'Nombre entier de 0 à 99.';
const NOT_STARTED_MESSAGE =
  "Le match n'a pas encore commencé : le résultat se saisit après le coup d'envoi.";
const SAVED_MESSAGE = 'Résultat enregistré.';
const UNEXPECTED_ERROR_MESSAGE = 'Une erreur inattendue est survenue.';

interface MatchResultFormProps {
  match: MatchView;
  /** Appelé après un enregistrement réussi : la liste des matchs doit être rechargée. */
  onSaved: () => void;
}

/** Saisie ou correction du résultat d'un match déjà commencé (`locked` ou `finished`). */
export function MatchResultForm({ match, onSaved }: MatchResultFormProps) {
  const errorId = useId();
  const [homeScore, setHomeScore] = useState(
    match.result ? String(match.result.homeScore) : '',
  );
  const [awayScore, setAwayScore] = useState(
    match.result ? String(match.result.awayScore) : '',
  );
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  if (match.status === 'upcoming') {
    return <p className="field__hint">{NOT_STARTED_MESSAGE}</p>;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError(null);
    setSuccess(null);
    try {
      await saveMatchResult(match.id, {
        homeScore: Number(homeScore),
        awayScore: Number(awayScore),
      });
      setSuccess(SAVED_MESSAGE);
      onSaved();
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : UNEXPECTED_ERROR_MESSAGE,
      );
    } finally {
      setSending(false);
    }
  }

  const fieldErrorId = error ? errorId : undefined;
  const scoreAttributes = {
    type: 'number',
    min: SCORE_MIN,
    max: SCORE_MAX,
    step: 1,
    required: true,
    hint: SCORE_HINT,
    errorId: fieldErrorId,
  } as const;

  return (
    <form onSubmit={handleSubmit}>
      <Field
        {...scoreAttributes}
        label={`Buts de ${match.homeTeam}`}
        name="homeScore"
        value={homeScore}
        onChange={(event) => setHomeScore(event.target.value)}
      />
      <Field
        {...scoreAttributes}
        label={`Buts de ${match.awayTeam}`}
        name="awayScore"
        value={awayScore}
        onChange={(event) => setAwayScore(event.target.value)}
      />
      <ErrorMessage id={errorId} message={error} />
      <div role="status">
        {success && <p className="field__hint">{success}</p>}
      </div>
      <Button type="submit" busy={sending}>
        {sending
          ? 'Enregistrement…'
          : match.result
            ? 'Corriger le résultat'
            : 'Enregistrer le résultat'}
      </Button>
    </form>
  );
}
