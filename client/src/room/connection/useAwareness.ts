import { useCallback, useRef, useSyncExternalStore } from "react";
import type { Awareness } from "./connectRoom";

const NOTHING: never[] = [];

// `read` must stay the same between renders, because the snapshot is kept until the awareness changes.
export function useAwareness<T>(
  awareness: Awareness | null,
  read: (clientId: number, state: unknown) => T | null,
) {
  const snapshot = useRef<T[] | null>(null);
  const isStale = useRef(true);

  const subscribe = useCallback(
    (onChange: () => void) => {
      isStale.current = true;
      if (!awareness) return () => {};
      const handleChange = () => {
        isStale.current = true;
        onChange();
      };
      awareness.on("change", handleChange);
      return () => awareness.off("change", handleChange);
    },
    [awareness],
  );

  function getSnapshot(): T[] {
    if (!awareness) return NOTHING;
    if (!isStale.current && snapshot.current) return snapshot.current;
    isStale.current = false;
    const next = Array.from(awareness.getStates())
      .filter(([clientId]) => clientId !== awareness.clientID)
      .map(([clientId, state]) => read(clientId, state))
      .filter((value) => value !== null);
    // Every cursor move changes the awareness; what this reads mostly stays the same.
    const kept = snapshot.current;
    if (kept && JSON.stringify(kept) === JSON.stringify(next)) return kept;
    snapshot.current = next;
    return next;
  }

  return useSyncExternalStore(subscribe, getSnapshot);
}
