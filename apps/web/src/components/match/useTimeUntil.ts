import { useEffect, useEffectEvent, useState } from 'react';

/** Fréquence de rafraîchissement du compte à rebours. */
const TICK_MS = 1000;

function remainingUntil(target: number): number {
  return Math.max(0, target - Date.now());
}

/**
 * Millisecondes restantes avant `isoInstant`, mises à jour chaque seconde, jusqu'à 0.
 * `onReachZero` est appelé une fois, quand le compte à rebours atteint 0 pendant l'affichage.
 * Confort d'affichage seulement : c'est l'API qui décide si un pronostic est accepté (R4).
 */
export function useTimeUntil(
  isoInstant: string,
  onReachZero?: () => void,
): number {
  const target = Date.parse(isoInstant);
  const [remaining, setRemaining] = useState(() => remainingUntil(target));
  const reachZero = useEffectEvent(() => onReachZero?.());

  useEffect(() => {
    if (remainingUntil(target) === 0) return undefined;
    const timer = setInterval(() => {
      const next = remainingUntil(target);
      setRemaining(next);
      if (next > 0) return;
      clearInterval(timer);
      reachZero();
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [target]);

  return remaining;
}
