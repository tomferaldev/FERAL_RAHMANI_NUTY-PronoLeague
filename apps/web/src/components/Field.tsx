import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label: string;
  /** Aide affichée sous le champ (règles de saisie). */
  hint?: string;
  /** `id` de la zone d'erreur à relier au champ (marque aussi le champ `aria-invalid`). */
  errorId?: string;
};

export function Field({ label, hint, errorId, ...inputProps }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        id={id}
        aria-invalid={errorId ? true : undefined}
        aria-describedby={
          [hint ? hintId : null, errorId ?? null].filter(Boolean).join(' ') ||
          undefined
        }
      />
      {hint && (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      )}
    </div>
  );
}
