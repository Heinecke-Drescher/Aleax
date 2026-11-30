import type { Vector2d } from "konva/lib/types";
import { isInteger, isRecord } from "../typeGuards";

export interface CarriedToken {
  id: string;
  x: number;
  y: number;
}

// The cells tokens are dragged to; whole positions, so a token never jumps when the move arrives.
export interface TokenDrag {
  tokens: CarriedToken[];
}

function toCarriedToken(value: unknown): CarriedToken | null {
  if (!isRecord(value)) return null;
  const { id, x, y } = value;
  if (typeof id !== "string" || !isInteger(x) || !isInteger(y)) return null;
  return { id, x, y };
}

// Awareness states come from other players, so their shape is not trusted.
export function toDrag(_clientId: number, state: unknown): TokenDrag | null {
  if (!isRecord(state) || !isRecord(state.drag)) return null;
  const { tokens } = state.drag;
  if (!Array.isArray(tokens)) return null;
  const carried = tokens.map(toCarriedToken);
  if (!carried.every((token) => token !== null)) return null;
  return { tokens: carried };
}

export function carriedPlaces(drags: readonly TokenDrag[]) {
  return new Map<string, Vector2d>(
    drags.flatMap(({ tokens }) => tokens.map(({ id, x, y }) => [id, { x, y }])),
  );
}
