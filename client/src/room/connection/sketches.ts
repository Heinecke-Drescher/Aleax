import { isPointList } from "../points";
import { validShape, type AreaShape } from "../shapes";
import { isRecord } from "../typeGuards";

// A shape or straight line while it is being drawn, as it will look once put down.
export type SharedSketch = { color: string; overFog: boolean } & (
  { shape: AreaShape } | { line: number[] }
);

export type Sketch = SharedSketch & { clientId: number };

// Awareness states come from other players, so their shape is not trusted.
export function toSketch(clientId: number, state: unknown): Sketch | null {
  if (!isRecord(state) || !isRecord(state.sketch)) return null;
  const { color, overFog, shape, line } = state.sketch;
  if (typeof color !== "string" || typeof overFog !== "boolean") return null;
  if (shape !== undefined) {
    const valid = validShape(shape);
    return valid && { clientId, color, overFog, shape: valid };
  }
  if (!isPointList(line) || line.length !== 4) return null;
  return { clientId, color, overFog, line: [...line] };
}
