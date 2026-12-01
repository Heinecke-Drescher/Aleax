import type { Vector2d } from "konva/lib/types";
import { useEffect, useRef, useState } from "react";
import { useFogGuard } from "../../fog/useFogGuard";
import type { ItemType } from "../../room/areaActions";
import type { Room } from "../../room/createRoom";
import { validCell } from "../../room/drawing";
import { CELL_SIZE, cellAt } from "../../room/grid";
import { cellKey } from "../../room/roomStore";
import {
  areaSelection,
  boxBetween,
  cellRect,
  clipToMap,
  isClickArea,
  NO_SELECTION,
  selectedArea,
  selectedItems,
  withoutItem,
  withPressedItem,
  type Selection,
} from "./selection";

export type SelectionControls = ReturnType<typeof useSelection>;

export function useSelection(room: Room) {
  const [selection, setSelection] = useState<Selection>(NO_SELECTION);
  const areaStart = useRef<{ point: Vector2d; clickDistance: number } | null>(
    null,
  );
  const addedOnPress = useRef<string | null>(null);
  const [isDrawingArea, setIsDrawingArea] = useState(false);
  const fogGuard = useFogGuard();
  const area = selectedArea(selection);
  const items = selectedItems(selection);

  useEffect(() => {
    const clear = () => setSelection(NO_SELECTION);
    room.undoManager.on("stack-item-popped", clear);
    return () => room.undoManager.off("stack-item-popped", clear);
  }, [room]);

  function clear() {
    setSelection(NO_SELECTION);
  }

  function beginArea(point: Vector2d, clickDistance: number) {
    areaStart.current = { point, clickDistance };
    setIsDrawingArea(true);
    clear();
  }

  function extendArea(point: Vector2d) {
    if (!areaStart.current) return;
    const next = clipToMap(
      boxBetween(areaStart.current.point, point),
      room.mapBounds(),
    );
    // Within the click distance the press is still a click, so no frame flashes up while clicking.
    const drawn = isClickArea(next, areaStart.current.clickDistance)
      ? null
      : next;
    if (drawn && fogGuard.hidesRect(drawn)) return;
    setSelection(areaSelection(drawn));
  }

  function cancelArea() {
    if (!areaStart.current) return;
    areaStart.current = null;
    setIsDrawingArea(false);
    clear();
  }

  // A click on a painted cell selects it as a frame around that cell, so moving, copying and
  // deleting work as for any frame.
  function endArea() {
    const start = areaStart.current;
    areaStart.current = null;
    setIsDrawingArea(false);
    if (!start || !isClickArea(area, start.clickDistance)) return;
    selectCellAt(start.point);
  }

  // A finger's tap on the empty map, which pans when it moves instead of drawing an area.
  function tap(point: Vector2d) {
    areaStart.current = null;
    setIsDrawingArea(false);
    clear();
    selectCellAt(point);
  }

  function selectCellAt(point: Vector2d) {
    const cell = cellAt(point);
    const key = cellKey(cell.x, cell.y);
    if (!validCell(key, room.cellsMap.get(key))) return;
    if (fogGuard.hidesCell(cell.x, cell.y)) return;
    setSelection(areaSelection(cellRect(cell)));
  }

  function moveArea(dx: number, dy: number) {
    if (!area) throw new Error("Moved a selection that does not exist");
    const moved = {
      ...area,
      x: area.x + dx * CELL_SIZE,
      y: area.y + dy * CELL_SIZE,
    };
    if (fogGuard.hidesRect(moved)) return;
    room.moveArea(area, dx, dy);
    setSelection(areaSelection(moved));
  }

  function pressItem(type: ItemType, id: string, isAdding: boolean) {
    const next = withPressedItem(selection, type, id, isAdding);
    addedOnPress.current = isAdding && next !== selection ? id : null;
    setSelection(next);
  }

  // Removing waits for the click, so Ctrl+drag on a selected item still drags the whole selection.
  function clickItem(type: ItemType, id: string, isAdding: boolean) {
    if (!isAdding || addedOnPress.current === id) return;
    setSelection(withoutItem(selection, type, id));
  }

  return {
    selection,
    area,
    isDrawingArea,
    items,
    set: setSelection,
    clear,
    beginArea,
    extendArea,
    endArea,
    cancelArea,
    tap,
    moveArea,
    pressItem,
    clickItem,
  };
}
