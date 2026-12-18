/**
 * Zone d'erreur annoncée aux lecteurs d'écran. Le conteneur `aria-live` reste dans le DOM
 * même vide, sinon l'annonce n'est pas fiable.
 */
export function ErrorMessage({ message }: { message: string | null }) {
  return (
    <div role="alert" aria-live="assertive" className="error-region">
      {message && <p className="error-message">{message}</p>}
    </div>
  );
}
