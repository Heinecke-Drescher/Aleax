import { rgba } from "@mantine/core";
import { Circle, Group } from "react-konva";
import {
  OUTLINE_EDGE_WIDTH,
  OUTLINE_WIDTH,
  tokenRingScale,
  useHighlightColor,
  useOutlineColors,
} from "../selection/highlight";
import { useStageZoom } from "../useStageZoom";

interface SelectionRingProps {
  size: number;
  color?: string;
}

export function SelectionRing({
  size,
  color: playerColor,
}: SelectionRingProps) {
  const outline = useOutlineColors();
  const { edge } = outline;
  const { groupRef, zoom } = useStageZoom();
  const scale = tokenRingScale(zoom);
  const width = OUTLINE_WIDTH * scale;
  const ring = {
    x: size / 2,
    y: size / 2,
    radius: size / 2 + width / 2 / zoom,
    strokeScaleEnabled: false,
  };

  // The inner half of the edge lies under the token.
  return (
    <Group ref={groupRef} listening={false}>
      <Circle
        {...ring}
        stroke={edge}
        strokeWidth={width + 2 * OUTLINE_EDGE_WIDTH * scale}
      />
      <Circle
        {...ring}
        stroke={playerColor ?? outline.color}
        strokeWidth={width}
      />
    </Group>
  );
}

// Lighter than on cells, so the token's picture stays recognizable.
const TINT_ALPHA = 0.25;

export function SelectionTint({ size }: { size: number }) {
  const highlightColor = useHighlightColor();
  return (
    <Circle
      x={size / 2}
      y={size / 2}
      radius={size / 2}
      fill={rgba(highlightColor, TINT_ALPHA)}
      listening={false}
    />
  );
}
