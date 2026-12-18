interface ErrorMessageProps {
  /** Identifiant référencé par `aria-describedby` des champs en erreur. */
  id?: string;
  message: string | null;
}

/**
 * Zone d'erreur annoncée aux lecteurs d'écran (`role="alert"`, qui implique `aria-live`).
 * Le conteneur reste dans le DOM même vide, sinon l'annonce n'est pas fiable.
 */
export function ErrorMessage({ id, message }: ErrorMessageProps) {
  return (
    <div id={id} role="alert" className="error-region">
      {message && <p className="error-message">{message}</p>}
    </div>
  );
}
