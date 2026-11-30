import { useEffect } from "react";
import type { Awareness } from "./connectRoom";

// For values that change seldom, e.g. once per cell, so they need no throttle.
export function useAwarenessField(
  awareness: Awareness | null,
  field: string,
  value: unknown,
) {
  useEffect(() => {
    awareness?.setLocalStateField(field, value);
  }, [awareness, field, value]);

  useEffect(
    () => () => awareness?.setLocalStateField(field, null),
    [awareness, field],
  );
}
