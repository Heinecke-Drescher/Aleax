import type { IRect } from "konva/lib/types";
import { CELL_SIZE } from "./grid";

// How far a selected area is being dragged, in whole cells.
export interface Shift {
  dx: number;
  dy: number;
}

export const NO_SHIFT: Shift = { dx: 0, dy: 0 };

// An area on its way: what it touched where it started moves along with it.
export interface AreaMove extends Shift {
  area: IRect;
}

export function isShifted({ dx, dy }: Shift) {
  return dx !== 0 || dy !== 0;
}

export function shiftedArea({ area, dx, dy }: AreaMove): IRect {
  return { ...area, x: area.x + dx * CELL_SIZE, y: area.y + dy * CELL_SIZE };
}

// The first move wins, so the own one goes first.
export function moveOf(
  moves: readonly AreaMove[],
  touches: (area: IRect) => boolean,
) {
  return moves.find(({ area }) => touches(area));
}
