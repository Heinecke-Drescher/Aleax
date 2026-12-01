import type { IRect } from "konva/lib/types";
import { isTouchedBy } from "../areaActions";
import type { Shift } from "../areaMoves";
import { isPlayerColor, type PlayerColor } from "../playerColors";
import { isFiniteNumber, isInteger, isRecord } from "../typeGuards";

// What a player has selected: an area stays one rectangle however much lies in it, also while
// dragged, as everyone works out its content; clicked tokens are few as they are picked one by one.
export type SharedSelection =
  { area: IRect; shift: Shift } | { tokens: readonly string[] };

export interface SelectedArea {
  clientId: number;
  name: string;
  color: PlayerColor;
  area: IRect;
  shift: Shift;
}

export interface SelectedTokens {
  color: PlayerColor;
  tokens: string[];
}

function toArea(value: unknown): IRect | null {
  if (!isRecord(value)) return null;
  const { x, y, width, height } = value;
  if (!isFiniteNumber(x) || !isFiniteNumber(y)) return null;
  if (!isFiniteNumber(width) || !isFiniteNumber(height)) return null;
  if (width < 0 || height < 0) return null;
  return { x, y, width, height };
}

function toShift(value: unknown): Shift | null {
  if (!isRecord(value)) return null;
  const { dx, dy } = value;
  if (!isInteger(dx) || !isInteger(dy)) return null;
  return { dx, dy };
}

// Awareness states come from other players, so their shape is not trusted.
export function toSelectedArea(
  clientId: number,
  state: unknown,
): SelectedArea | null {
  if (!isRecord(state) || !isRecord(state.selection)) return null;
  const { name, color } = state;
  if (typeof name !== "string" || !isPlayerColor(color)) return null;
  const area = toArea(state.selection.area);
  const shift = toShift(state.selection.shift);
  return area && shift && { clientId, name, color, area, shift };
}

export function toSelectedTokens(
  _clientId: number,
  state: unknown,
): SelectedTokens | null {
  if (!isRecord(state) || !isRecord(state.selection)) return null;
  const { color } = state;
  const { tokens } = state.selection;
  if (!isPlayerColor(color) || !Array.isArray(tokens)) return null;
  if (!tokens.every((id) => typeof id === "string")) return null;
  return { color, tokens };
}

export function areaHolder(
  areas: readonly SelectedArea[],
  { x, y, size }: { x: number; y: number; size: number },
) {
  return areas.find(({ area }) => isTouchedBy(area, x, y, size))?.color;
}

// One ring per token, so several players holding it show the first one's color.
export function tokenHolders(selections: readonly SelectedTokens[]) {
  const holders = new Map<string, PlayerColor>();
  for (const { color, tokens } of selections) {
    for (const id of tokens) if (!holders.has(id)) holders.set(id, color);
  }
  return holders;
}
