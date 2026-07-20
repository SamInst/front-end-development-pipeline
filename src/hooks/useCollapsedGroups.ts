import { useCallback, useEffect, useState } from 'react';

/** Per-project collapse state for module groups, persisted in localStorage. */
export function useCollapsedGroups(projetoId: number) {
  const key = `esteira:collapsed:${projetoId}`;

  const [ids, setIds] = useState<Set<number>>(() => load(key));

  // Reload when switching projects.
  useEffect(() => {
    setIds(load(key));
  }, [key]);

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify([...ids]));
    } catch {
      /* ignore quota/availability errors */
    }
  }, [key, ids]);

  const toggle = useCallback((moduloId: number) => {
    setIds((prev) => {
      const next = new Set(prev);
      if (next.has(moduloId)) next.delete(moduloId);
      else next.add(moduloId);
      return next;
    });
  }, []);

  const isCollapsed = useCallback((moduloId: number) => ids.has(moduloId), [ids]);

  return { isCollapsed, toggle };
}

function load(key: string): Set<number> {
  try {
    const raw = localStorage.getItem(key);
    return new Set(raw ? (JSON.parse(raw) as number[]) : []);
  } catch {
    return new Set();
  }
}
