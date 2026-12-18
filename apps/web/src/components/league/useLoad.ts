import { useCallback, useEffect, useRef, useState } from 'react';

export type LoadState<T> =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; data: T };

const UNKNOWN_ERROR_MESSAGE = 'Erreur inconnue';
const LOADING: LoadState<never> = { kind: 'loading' };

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

/** L'état est rangé avec le `loader` qui l'a produit : si `loader` change, on repasse à « loading ». */
interface Stored<T> {
  loader: () => Promise<T>;
  state: LoadState<T>;
}

/**
 * Charge une donnée de l'API au montage (et quand `loader` change, donc `loader` doit
 * être stable : `useCallback`). `retry` relance avec l'écran de chargement,
 * `refresh` relit sans le montrer. Seule la réponse du dernier appel est appliquée :
 * une réponse en retard (ancien `loader`, démontage, double clic) est ignorée.
 */
export function useLoad<T>(loader: () => Promise<T>) {
  const [stored, setStored] = useState<Stored<T> | null>(null);
  const latestRequest = useRef(0);

  const load = useCallback(async () => {
    latestRequest.current += 1;
    const request = latestRequest.current;
    const state = await runLoader(loader);
    if (request === latestRequest.current) setStored({ loader, state });
  }, [loader]);

  useEffect(() => {
    void load();
    return () => {
      latestRequest.current += 1;
    };
  }, [load]);

  const retry = useCallback(async () => {
    setStored({ loader, state: LOADING });
    await load();
  }, [loader, load]);

  const state: LoadState<T> =
    stored !== null && stored.loader === loader ? stored.state : LOADING;
  return { state, retry, refresh: load };
}
