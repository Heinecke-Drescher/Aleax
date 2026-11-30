import { useMantineTheme } from "@mantine/core";
import { Group } from "react-konva";
import { useFogGuard } from "../fog/useFogGuard";
import type { Awareness } from "../room/connection/connectRoom";
import { hidesMeasure, toMeasure } from "../room/connection/measures";
import { useAwareness } from "../room/connection/useAwareness";
import { DistanceMeasure } from "./tools/DistanceMeasure";

interface MeasuresProps {
  awareness: Awareness | null;
}

// The rulers of the other players, from their measure tool or a token they drag.
export function Measures({ awareness }: MeasuresProps) {
  const theme = useMantineTheme();
  const measures = useAwareness(awareness, toMeasure);
  const { hidesSquare } = useFogGuard();

  return (
    <Group listening={false}>
      {measures
        .filter((measure) => !hidesMeasure(hidesSquare, measure))
        .map((measure) => (
          <DistanceMeasure
            key={measure.clientId}
            measurement={measure}
            color={theme.colors[measure.color][6]}
          />
        ))}
    </Group>
  );
}
