import { isInteger, isRecord } from "../typeGuards";
import { isTokenSize, type Square } from "../grid";
import { isPlayerColor, type PlayerColor } from "../playerColors";
import type { Vector2d } from "konva/lib/types";

export interface Measure {
  clientId: number;
  color: PlayerColor;
  from: Vector2d;
  to: Vector2d;
  size: number;
}

function toCell(value: unknown): Vector2d | null {
  if (!isRecord(value)) return null;
  const { x, y } = value;
  if (!isInteger(x) || !isInteger(y)) return null;
  return { x, y };
}

// Awareness states come from other players, so their shape is not trusted.
export function toMeasure(clientId: number, state: unknown): Measure | null {
  if (!isRecord(state)) return null;
  const { color, measure } = state;
  if (!isPlayerColor(color) || !isRecord(measure)) return null;
  const from = toCell(measure.from);
  const to = toCell(measure.to);
  const { size } = measure;
  if (!from || !to || !isTokenSize(size)) return null;
  return { clientId, color, from, to, size };
}

// A ruler or dragged token ending under the fog would show players where a hidden token goes.
export function hidesMove(
  hidesSquare: (square: Square) => boolean,
  { from, to, size }: Pick<Measure, "from" | "to" | "size">,
) {
  return hidesSquare({ ...from, size }) || hidesSquare({ ...to, size });
}
