import type { IRect } from "konva/lib/types";
import { Group, Rect } from "react-konva";
import { isTouchedBy } from "../../room/areaActions";
import { CELL_SIZE } from "../../room/grid";
import { moveOf, type AreaMove } from "../../room/areaMoves";
import { cellKey } from "../../room/roomStore";
import { useCells } from "../../room/useCells";
import { HIGHLIGHT_OPACITY, useHighlightColor } from "../selection/highlight";

interface CellsProps {
  selection: IRect | null;
  moves: readonly AreaMove[];
}

export function Cells({ selection, moves }: CellsProps) {
  const highlightColor = useHighlightColor();
  const shown = useCells().map((cell) => {
    const move = moveOf(moves, (area) => isTouchedBy(area, cell.x, cell.y, 1));
    const at = move ? { x: cell.x + move.dx, y: cell.y + move.dy } : cell;
    return { cell, at, isMoved: move !== undefined };
  });
  // Moved cells cover the ones where they land, as they replace them when put down.
  shown.sort((a, b) => Number(a.isMoved) - Number(b.isMoved));

  return (
    <Group listening={false}>
      {shown.map(({ cell, at }) => (
        <Rect
          key={cellKey(cell.x, cell.y)}
          x={at.x * CELL_SIZE}
          y={at.y * CELL_SIZE}
          width={CELL_SIZE}
          height={CELL_SIZE}
          fill={cell.color}
        />
      ))}
      {shown
        .filter(
          ({ cell }) => selection && isTouchedBy(selection, cell.x, cell.y, 1),
        )
        .map(({ cell, at }) => (
          <Rect
            key={`highlight-${cellKey(cell.x, cell.y)}`}
            x={at.x * CELL_SIZE}
            y={at.y * CELL_SIZE}
            width={CELL_SIZE}
            height={CELL_SIZE}
            fill={highlightColor}
            opacity={HIGHLIGHT_OPACITY}
          />
        ))}
    </Group>
  );
}
