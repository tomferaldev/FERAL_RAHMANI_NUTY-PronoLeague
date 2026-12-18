import { useRef, useState } from 'react';
import { Button } from '../Button';

const COPIED_MESSAGE = 'Code copié dans le presse-papiers.';
const COPY_FAILED_MESSAGE =
  'Copie impossible : le code est sélectionné, copie-le avec Ctrl+C.';

interface InviteCodeProps {
  code: string;
}

/**
 * Affiche le code d'invitation et le copie avec `navigator.clipboard`.
 * Si la copie échoue (contexte non sécurisé, permission refusée), le code est
 * sélectionné pour une copie manuelle.
 */
export function InviteCode({ code }: InviteCodeProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setMessage(COPIED_MESSAGE);
    } catch {
      inputRef.current?.select();
      setMessage(COPY_FAILED_MESSAGE);
    }
  }

  return (
    <div className="invite-code">
      <label className="invite-code__label">
        Code d'invitation
        <input
          ref={inputRef}
          className="invite-code__value"
          value={code}
          readOnly
          onFocus={(event) => event.target.select()}
        />
      </label>
      <Button
        variant="ghost"
        aria-label={`Copier le code d'invitation ${code}`}
        onClick={() => void copy()}
      >
        Copier
      </Button>
      <div role="status" className="invite-code__message">
        {message}
      </div>
    </div>
  );
}
