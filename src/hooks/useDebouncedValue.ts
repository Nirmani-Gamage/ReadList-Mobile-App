import { useEffect, useState } from 'react';

export type Debouncer<T> = {
  /** Schedules `value`; a push before the delay ends replaces it and restarts the wait. */
  push: (value: T) => void;
  /** Drops a pending value. */
  cancel: () => void;
};

/** Calls `onSettle` with the last pushed value once `delayMs` passes without a new push. */
export function createDebouncer<T>(delayMs: number, onSettle: (value: T) => void): Debouncer<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    push(value) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = undefined;
        onSettle(value);
      }, delayMs);
    },
    cancel() {
      clearTimeout(timer);
      timer = undefined;
    },
  };
}

/**
 * Returns `value` once it has stopped changing for `delayMs`. Each change cancels the
 * pending one (effect cleanup), so fast typing only settles on the last value.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const debouncer = createDebouncer<T>(delayMs, setDebounced);
    debouncer.push(value);
    return debouncer.cancel;
  }, [value, delayMs]);

  return debounced;
}
