import type { IRect } from "konva/lib/types";
import { isTouchedBy } from "../areaActions";
import { isPlayerColor, type PlayerColor } from "../playerColors";
import { isFiniteNumber, isRecord } from "../typeGuards";

// What a player has selected: an area stays one rectangle however much lies in it,
// clicked tokens are few as they are picked one by one.
export type SharedSelection = { area: IRect } | { tokens: readonly string[] };

export interface SelectedArea {
  clientId: number;
  name: string;
  color: PlayerColor;
  area: IRect;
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

// Awareness states come from other players, so their shape is not trusted.
export function toSelectedArea(
  clientId: number,
  state: unknown,
): SelectedArea | null {
  if (!isRecord(state) || !isRecord(state.selection)) return null;
  const { name, color } = state;
  if (typeof name !== "string" || !isPlayerColor(color)) return null;
  const area = toArea(state.selection.area);
  return area && { clientId, name, color, area };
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
