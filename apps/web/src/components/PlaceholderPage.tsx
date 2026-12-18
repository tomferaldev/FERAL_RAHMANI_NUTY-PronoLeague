import type { ReactNode } from 'react';
import { Card } from './Card';

interface PlaceholderPageProps {
  title: string;
  emoji: string;
  children: ReactNode;
}

/** Cadre des écrans d'attente, remplacé par le vrai contenu dans les issues suivantes. */
export function PlaceholderPage({
  title,
  emoji,
  children,
}: PlaceholderPageProps) {
  return (
    <section className="page">
      <h1>
        <span aria-hidden="true">{emoji} </span>
        {title}
      </h1>
      <Card className="placeholder">{children}</Card>
    </section>
  );
}
