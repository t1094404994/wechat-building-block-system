import { useCallback, useRef, useState } from 'react';

const MAX_HISTORY = 50;

export function useConfigHistory<T>(initial: T) {
  const [past, setPast] = useState<T[]>([]);
  const [present, setPresentState] = useState(initial);
  const [future, setFuture] = useState<T[]>([]);
  const skipHistory = useRef(false);

  const setPresent = useCallback((value: T | ((prev: T) => T), recordHistory = true) => {
    setPresentState((prev) => {
      const next = typeof value === 'function' ? (value as (p: T) => T)(prev) : value;
      if (recordHistory && !skipHistory.current) {
        setPast((p) => [...p.slice(-MAX_HISTORY + 1), prev]);
        setFuture([]);
      }
      skipHistory.current = false;
      return next;
    });
  }, []);

  const reset = useCallback((value: T) => {
    skipHistory.current = true;
    setPast([]);
    setFuture([]);
    setPresentState(value);
  }, []);

  const undo = useCallback(() => {
    setPast((p) => {
      if (!p.length) return p;
      const previous = p[p.length - 1];
      setPresentState((current) => {
        setFuture((f) => [current, ...f]);
        skipHistory.current = true;
        return previous;
      });
      return p.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (!f.length) return f;
      const next = f[0];
      setPresentState((current) => {
        setPast((p) => [...p, current]);
        skipHistory.current = true;
        return next;
      });
      return f.slice(1);
    });
  }, []);

  return {
    present,
    setPresent,
    reset,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}
