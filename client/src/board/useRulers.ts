import { useMantineTheme } from "@mantine/core";
import { useFogGuard } from "../fog/useFogGuard";
import { usePlayer } from "../player/PlayerContext";
import type { Awareness } from "../room/connection/connectRoom";
import { hidesMove, toMeasure } from "../room/connection/measures";
import { useAwareness } from "../room/connection/useAwareness";
import type { Ruler } from "./tools/DistanceMeasure";
import type { Measurement } from "./tools/measurement";

// The own ruler and those of the other players, from a measure tool or a dragged token.
export function useRulers(
  awareness: Awareness | null,
  own: Measurement | null,
): Ruler[] {
  const theme = useMantineTheme();
  const player = usePlayer();
  const others = useAwareness(awareness, toMeasure);
  const { hidesSquare } = useFogGuard();

  return [
    ...others
      .filter((measure) => !hidesMove(hidesSquare, measure))
      .map((measure) => ({
        key: String(measure.clientId),
        measurement: measure,
        color: theme.colors[measure.color][6],
      })),
    ...(own
      ? [{ key: "own", measurement: own, color: theme.colors[player.color][6] }]
      : []),
  ];
}
