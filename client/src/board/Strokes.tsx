import { alpha } from "@mantine/core";
import type { KonvaEventObject } from "konva/lib/Node";
import type { IRect } from "konva/lib/types";
import { Group, Line } from "react-konva";
import { moveOf, type AreaMove } from "../room/areaMoves";
import type { Sketch } from "../room/connection/sketches";
import { shapeOutline } from "../room/shapes";
import { isClosed, isOverFog, shiftPoints } from "../room/drawing";
import { CELL_SIZE } from "../room/grid";
import { strokeTouches } from "../room/strokeTouches";
import { useStrokes } from "../room/useStrokes";
import {
  OUTLINE_OUTSIDE,
  OUTLINE_WIDTH,
  outlineScale,
  useOutlineColors,
} from "./selection/highlight";
import { useStageZoom } from "./useStageZoom";

const STROKE_WIDTH = 4;
const HIT_WIDTH = 16;
const SHAPE_FILL_OPACITY = 0.25;
const LINE_SHAPE = {
  tension: 0.5,
  lineCap: "round",
  lineJoin: "round",
} as const;
const OUTLINE_SHAPE = { closed: true, lineJoin: "round" } as const;

function lineShape(closed: boolean | undefined) {
  return closed ? OUTLINE_SHAPE : LINE_SHAPE;
}

interface StrokeLineProps {
  id?: string;
  color: string;
  points: number[];
  closed?: boolean;
  draggable?: boolean;
}

interface StrokesProps {
  overFog: boolean;
  draft: StrokeLineProps | null;
  sketches: readonly Sketch[];
  selection: IRect | null;
  moves: readonly AreaMove[];
  selectedIds: readonly string[];
  listening: boolean;
  draggable: boolean;
  onStrokePress: (id: string, event: KonvaEventObject<PointerEvent>) => void;
  onStrokeClick: (id: string, event: KonvaEventObject<PointerEvent>) => void;
}

export function StrokeLine({
  id,
  color,
  points,
  closed,
  draggable,
}: StrokeLineProps) {
  const line = (
    <Line
      {...lineShape(closed)}
      id={id}
      points={points}
      stroke={color}
      strokeWidth={STROKE_WIDTH}
      hitStrokeWidth={HIT_WIDTH}
      draggable={draggable}
    />
  );
  if (!closed) return line;
  // Only the outline listens, so frames can still be drawn inside a large area.
  return (
    <>
      <Line
        {...OUTLINE_SHAPE}
        name={id}
        points={points}
        fill={alpha(color, SHAPE_FILL_OPACITY)}
        listening={false}
      />
      {line}
    </>
  );
}

// Drawn under the stroke and as wide as it plus the outline on both sides, so it touches it.
// The id as name lets item drags move it along with its stroke.
function StrokeOutline({
  id,
  points,
  closed,
}: {
  id: string;
  points: number[];
  closed: boolean | undefined;
}) {
  const { color, edge } = useOutlineColors();
  const { groupRef, zoom } = useStageZoom();
  const line = { ...lineShape(closed), points };
  const outlinePixel = outlineScale(zoom) / zoom;

  return (
    <Group ref={groupRef} name={id} listening={false}>
      <Line
        {...line}
        stroke={edge}
        strokeWidth={STROKE_WIDTH + 2 * OUTLINE_OUTSIDE * outlinePixel}
      />
      <Line
        {...line}
        stroke={color}
        strokeWidth={STROKE_WIDTH + 2 * OUTLINE_WIDTH * outlinePixel}
      />
    </Group>
  );
}

function SketchLine({ sketch }: { sketch: Sketch }) {
  if ("line" in sketch) {
    return <StrokeLine color={sketch.color} points={sketch.line} />;
  }
  const points = shapeOutline(sketch.shape);
  if (!points) throw new Error("A sketched shape needs a size");
  return <StrokeLine color={sketch.color} points={points} closed />;
}

export function Strokes({
  overFog,
  draft,
  sketches,
  selection,
  moves,
  selectedIds,
  listening,
  draggable,
  onStrokePress,
  onStrokeClick,
}: StrokesProps) {
  const strokes = useStrokes()
    .filter((stroke) => isOverFog(stroke) === overFog)
    .map((stroke) => {
      const move = moveOf(moves, (area) => strokeTouches(stroke, area));
      if (!move) return { stroke, points: stroke.points };
      const { dx, dy } = move;
      return {
        stroke,
        points: shiftPoints(stroke.points, dx * CELL_SIZE, dy * CELL_SIZE),
      };
    });
  const selected = strokes.filter(
    ({ stroke }) =>
      selectedIds.includes(stroke.id) ||
      (selection && strokeTouches(stroke, selection)),
  );
  return (
    <Group
      listening={listening}
      onPointerDown={(event) => {
        const id = event.target.id();
        if (id) onStrokePress(id, event);
      }}
      onPointerClick={(event) => {
        const id = event.target.id();
        if (id) onStrokeClick(id, event);
      }}
    >
      {selected.map(({ stroke, points }) => (
        <StrokeOutline
          key={`highlight-${stroke.id}`}
          id={stroke.id}
          points={points}
          closed={isClosed(stroke)}
        />
      ))}
      {strokes.map(({ stroke, points }) => (
        <StrokeLine
          key={stroke.id}
          id={stroke.id}
          color={stroke.color}
          points={points}
          closed={isClosed(stroke)}
          draggable={draggable}
        />
      ))}
      {sketches
        .filter((sketch) => sketch.overFog === overFog)
        .map((sketch) => (
          <SketchLine key={`sketch-${sketch.clientId}`} sketch={sketch} />
        ))}
      {draft && <StrokeLine color={draft.color} points={draft.points} />}
    </Group>
  );
}
