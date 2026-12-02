import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

function readValue<T>(key: string, initial: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as T;
    if (
      typeof initial === 'object' &&
      initial !== null &&
      !Array.isArray(initial) &&
      typeof parsed === 'object' &&
      parsed !== null &&
      !Array.isArray(parsed)
    ) {
      return { ...initial, ...parsed };
    }
    return parsed;
  } catch {
    return initial;
  }
}

/**
 * Local settings only. Text is never stored here; it stays in the tab.
 */
export function useStoredState<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readValue(key, initial));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable in private windows. The app still works.
    }
  }, [key, value]);

  return [value, setValue];
}
