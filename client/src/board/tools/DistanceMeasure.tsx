import { Group, Line } from "react-konva";
import { CELL_SIZE, FEET_PER_CELL, squareCenter } from "../../room/grid";
import { cellDistance, type Measurement } from "./measurement";
import { labelPlaceClearOfFinger } from "../labelPlace";
import { MapLabel } from "../MapLabel";
import { useStageZoom } from "../useStageZoom";

export interface Ruler {
  key: string;
  measurement: Measurement;
  color: string;
}

interface RulersProps {
  rulers: readonly Ruler[];
}

function ends({ from, to, size }: Measurement) {
  return {
    from: squareCenter(from.x, from.y, size),
    to: squareCenter(to.x, to.y, size),
  };
}

// Below the tokens, as a tape lies on the table under the minis.
export function RulerLines({ rulers }: RulersProps) {
  const { groupRef, zoom } = useStageZoom();

  return (
    <Group ref={groupRef} listening={false}>
      {rulers.map(({ key, measurement, color }) => {
        const { from, to } = ends(measurement);
        const rotation =
          (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
        return (
          <Group key={key}>
            <Line
              points={[from.x, from.y, to.x, to.y]}
              stroke={color}
              strokeWidth={3}
              strokeScaleEnabled={false}
              lineCap="round"
            />
            {[from, to].map((point, index) => (
              <Group
                key={index}
                {...point}
                rotation={rotation}
                scaleX={1 / zoom}
                scaleY={1 / zoom}
              >
                <Line
                  points={[0, -6, 0, 6]}
                  stroke={color}
                  strokeWidth={3}
                  lineCap="round"
                />
              </Group>
            ))}
          </Group>
        );
      })}
    </Group>
  );
}

export function RulerLabels({ rulers }: RulersProps) {
  const { groupRef, zoom } = useStageZoom();

  return (
    <Group ref={groupRef} listening={false}>
      {rulers.map(({ key, measurement, color }) => {
        const { from, to } = ends(measurement);
        const cells = cellDistance(measurement);
        return (
          <MapLabel
            key={key}
            // Beyond the end square, which often holds the token measured to.
            place={labelPlaceClearOfFinger(
              to,
              from,
              (measurement.size * CELL_SIZE) / 2,
            )}
            zoom={zoom}
            color={color}
            text={`${cells * FEET_PER_CELL} ft · ${cells} ${cells === 1 ? "cell" : "cells"}`}
          />
        );
      })}
    </Group>
  );
}
