import { useEffect, useRef } from "react";
import type { Awareness } from "./connectRoom";

type Fields = Readonly<Record<string, unknown>>;

export function setAwarenessFields(awareness: Awareness, fields: Fields) {
  const state = awareness.getLocalState();
  if (state !== null) awareness.setLocalState({ ...state, ...fields });
}

// For values that change seldom, e.g. once per cell, so they need no throttle. Every change
// is one message to all players, so fields that change together are sent together.
// `fields` must stay the same object while its values do.
export function useAwarenessFields(
  awareness: Awareness | null,
  fields: Fields,
) {
  const latest = useRef(fields);

  useEffect(() => {
    latest.current = fields;
    if (awareness) setAwarenessFields(awareness, fields);
  }, [awareness, fields]);

  useEffect(
    () => () => {
      if (!awareness) return;
      const cleared = Object.keys(latest.current).map((key) => [key, null]);
      setAwarenessFields(awareness, Object.fromEntries(cleared));
    },
    [awareness],
  );
}
