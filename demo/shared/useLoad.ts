import { useCallback, useEffect, useRef, useState } from 'react';

/** The loads that are on the screen, to run again after a change. */
const onScreen = new Set<() => Promise<void>>();

export const reloadScreen = () =>
  Promise.all([...onScreen].map((reload) => reload()));

/**
 * Loads what a component shows, and loads it again when one of the inputs
 * changes. Pass every value that `load` uses as an input.
 */
export function useLoad<Data>(
  load: () => Promise<Data>,
  inputs: unknown[] = [],
) {
  const key = JSON.stringify(inputs);
  const [loaded, setLoaded] = useState<Loaded<Data>>({ key });
  const currentLoad = useRef(load);
  const lastCall = useRef(0);

  useEffect(() => {
    currentLoad.current = load;
  });

  const reload = useCallback(async () => {
    const call = ++lastCall.current;
    const answer = await currentLoad.current().then(
      (data) => ({ key, data }),
      (error: Error) => ({ key, error }),
    );
    // An older answer that arrives late must not replace a newer one.
    if (call !== lastCall.current) return;
    setLoaded((before) => {
      // When loading again fails, what is on the screen stays.
      const keepsData =
        'error' in answer && before.key === key && before.data !== undefined;
      return keepsData ? before : answer;
    });
  }, [key]);

  useEffect(() => {
    void reload();
    onScreen.add(reload);
    return () => void onScreen.delete(reload);
  }, [reload]);

  const isCurrent = loaded.key === key;
  const data = isCurrent ? loaded.data : undefined;
  const error = isCurrent ? loaded.error : undefined;
  return {
    data,
    /** Also has the data of the inputs before, until that of the new ones. */
    latestData: loaded.data,
    /** Why there is nothing to show. */
    error,
    isLoading: data === undefined && !error,
    retry: () => {
      setLoaded({ key });
      void reload();
    },
  };
}

interface Loaded<Data> {
  /** The inputs that it was loaded for. */
  key: string;
  data?: Data;
  error?: Error;
}
