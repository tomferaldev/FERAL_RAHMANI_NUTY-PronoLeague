import { useCallback, useEffect, useState } from 'react';

export type LoadState<T> =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; data: T };

const UNKNOWN_ERROR_MESSAGE = 'Erreur inconnue';

/** Exécute le chargement ; une erreur de l'API devient un état affichable, jamais avalée. */
async function runLoader<T>(loader: () => Promise<T>): Promise<LoadState<T>> {
  try {
    return { kind: 'ready', data: await loader() };
  } catch (caught) {
    const message =
      caught instanceof Error ? caught.message : UNKNOWN_ERROR_MESSAGE;
    return { kind: 'error', message };
  }
}

/**
 * Charge une donnée de l'API au montage (et quand `loader` change, donc `loader` doit
 * être stable : `useCallback`). `retry` relance avec l'écran de chargement,
 * `refresh` relit sans le montrer.
 */
export function useLoad<T>(loader: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ kind: 'loading' });

  useEffect(() => {
    let cancelled = false;
    void runLoader(loader).then((loaded) => {
      if (!cancelled) setState(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [loader]);

  const retry = useCallback(async () => {
    setState({ kind: 'loading' });
    setState(await runLoader(loader));
  }, [loader]);

  const refresh = useCallback(async () => {
    setState(await runLoader(loader));
  }, [loader]);

  return { state, retry, refresh };
}
