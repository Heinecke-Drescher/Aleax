import { useEffect } from "react";
import type { Awareness } from "../room/connection/connectRoom";
import type { Measurement } from "./tools/measurement";

// No throttle: a ruler only changes when its end moves to another cell.
export function useMeasureBroadcast(
  awareness: Awareness | null,
  measurement: Measurement | null,
) {
  useEffect(() => {
    awareness?.setLocalStateField("measure", measurement);
  }, [awareness, measurement]);

  useEffect(
    () => () => awareness?.setLocalStateField("measure", null),
    [awareness],
  );
}
