import { Button } from '../Button';
import { Card } from '../Card';
import { ErrorMessage } from '../ErrorMessage';

interface LoadErrorProps {
  message: string;
  onRetry: () => void;
}

/** Erreur de chargement avec le bouton « Réessayer » (même présentation que les matchs). */
export function LoadError({ message, onRetry }: LoadErrorProps) {
  return (
    <Card>
      <ErrorMessage message={message} />
      <Button onClick={onRetry}>Réessayer</Button>
    </Card>
  );
}
