import type { Vector2d } from "konva/lib/types";
import { useRef, useState } from "react";
import type { Room } from "../../room/createRoom";
import { cellAt, clampCellToMap, containsCell } from "../../room/grid";
import type { BoardTool } from "./tool";

export interface FogFrame {
  from: Vector2d;
  to: Vector2d;
}

export function useFogTool(room: Room, action: "reveal" | "hide") {
  const [frame, setFrame] = useState<FogFrame | null>(null);
  // A press beside the map starts the frame at the map's edge once it leaves its cell, so a click
  // there changes nothing.
  const besideStart = useRef<Vector2d | null>(null);
  const tool: BoardTool = {
    selectsItems: false,
    listensToDrawings: false,
    onDown({ point }) {
      const cell = cellAt(point);
      if (containsCell(room.mapBounds(), cell.x, cell.y)) {
        setFrame({ from: cell, to: cell });
        return;
      }
      besideStart.current = cell;
    },
    onMove({ point }) {
      const cell = cellAt(point);
      const to = clampCellToMap(cell, room.mapBounds());
      const start = besideStart.current;
      if (start && (start.x !== cell.x || start.y !== cell.y)) {
        besideStart.current = null;
        setFrame({ from: clampCellToMap(start, room.mapBounds()), to });
        return;
      }
      setFrame((current) => {
        if (!current || (current.to.x === to.x && current.to.y === to.y)) {
          return current;
        }
        return { ...current, to };
      });
    },
    onUp() {
      besideStart.current = null;
      if (frame) {
        const apply = action === "reveal" ? room.revealCells : room.hideCells;
        apply(frame.from, frame.to);
      }
      setFrame(null);
    },
    onCancel() {
      besideStart.current = null;
      setFrame(null);
    },
  };

  return { tool, frame };
}
