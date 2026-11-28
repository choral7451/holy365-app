import { useFocusEffect } from 'expo-router';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

/** Loads when the screen comes into focus (so numbers refresh after copying). `key` changes trigger a reload too */
export function useFocusData<T>(load: () => Promise<T>, key = ''): { data: T | null; error: unknown; reload: () => void } {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const loader = useRef(load);
  useLayoutEffect(() => {
    loader.current = load;
  });

  const run = useCallback(() => {
    loader.current()
      .then(value => {
        setData(value);
        setError(null);
      })
      .catch(setError);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  useFocusEffect(run);
  return { data, error, reload: run };
}
