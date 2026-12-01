import { describe, expect, it } from "vitest";
import { NO_ITEMS, oneItem } from "../../room/areaActions";
import { CELL_SIZE, DEFAULT_MAP_BOUNDS, mapRect } from "../../room/grid";
import { TEXT_FONT_SIZES } from "../../room/texts";
import {
  areaSelection,
  boxBetween,
  cellOffset,
  cellPasteTarget,
  cellRect,
  centeredOn,
  clipBounds,
  clipToMap,
  frameOffset,
  gridBounds,
  isClickArea,
  itemsSelection,
  linesBounds,
  NO_SELECTION,
  onlyItem,
  pixelOffset,
  reshapableStrokeId,
  roundToCells,
  selectedArea,
  selectedItems,
  squaresBounds,
  withoutItem,
  withPressedItem,
  type Selection,
} from "./selection";

const defaultMap = DEFAULT_MAP_BOUNDS;
const { width: mapWidth, height: mapHeight } = mapRect(defaultMap);

describe("boxBetween", () => {
  it("spans from the start to the end point", () => {
    expect(boxBetween({ x: 10, y: 20 }, { x: 40, y: 60 })).toEqual({
      x: 10,
      y: 20,
      width: 30,
      height: 40,
    });
  });

  it("also works when dragging up and to the left", () => {
    expect(boxBetween({ x: 40, y: 60 }, { x: 10, y: 20 })).toEqual({
      x: 10,
      y: 20,
      width: 30,
      height: 40,
    });
  });
});

describe("item selection rules", () => {
  const area = areaSelection({ x: 0, y: 0, width: 10, height: 10 });
  const strokes = (ids: string[]): Selection => ({
    kind: "items",
    items: { ...NO_ITEMS, strokes: ids },
  });

  it("selects only the pressed item", () => {
    expect(withPressedItem(strokes(["a"]), "strokes", "b", false)).toEqual(
      strokes(["b"]),
    );
    expect(withPressedItem(strokes(["a"]), "tokens", "t", false)).toEqual({
      kind: "items",
      items: oneItem("tokens", "t"),
    });
  });

  it("adds the pressed item while the add key is held", () => {
    expect(withPressedItem(strokes(["a"]), "strokes", "b", true)).toEqual(
      strokes(["a", "b"]),
    );
    expect(withPressedItem(strokes(["a"]), "tokens", "t", true)).toEqual({
      kind: "items",
      items: { ...NO_ITEMS, strokes: ["a"], tokens: ["t"] },
    });
  });

  it("keeps the selection when pressing a selected item", () => {
    const selection = strokes(["a", "b"]);
    expect(withPressedItem(selection, "strokes", "b", false)).toBe(selection);
    expect(withPressedItem(selection, "strokes", "b", true)).toBe(selection);
  });

  it("replaces an area with the pressed item", () => {
    expect(withPressedItem(area, "strokes", "a", true)).toEqual(strokes(["a"]));
  });

  it("selects items only when there are any", () => {
    expect(itemsSelection(oneItem("texts", "x"))).toEqual({
      kind: "items",
      items: oneItem("texts", "x"),
    });
    expect(itemsSelection(NO_ITEMS)).toBe(NO_SELECTION);
  });

  it("removes an item and ends up with no selection when empty", () => {
    expect(withoutItem(strokes(["a", "b"]), "strokes", "a")).toEqual(
      strokes(["b"]),
    );
    expect(withoutItem(strokes(["a"]), "strokes", "a")).toBe(NO_SELECTION);
  });

  it("reads area and items only from the matching kind", () => {
    expect(selectedArea(area)).toEqual({ x: 0, y: 0, width: 10, height: 10 });
    expect(selectedItems(area)).toEqual(NO_ITEMS);
    expect(selectedArea(strokes(["a"]))).toBeNull();
  });
});

describe("reshapableStrokeId", () => {
  it("allows reshaping only a single selected stroke", () => {
    expect(reshapableStrokeId(oneItem("strokes", "s"))).toBe("s");
    expect(
      reshapableStrokeId({ strokes: ["s", "r"], tokens: [], texts: [] }),
    ).toBeNull();
    expect(
      reshapableStrokeId({ strokes: ["s"], tokens: ["t"], texts: [] }),
    ).toBeNull();
    expect(
      reshapableStrokeId({ strokes: ["s"], tokens: [], texts: ["x"] }),
    ).toBeNull();
    expect(
      reshapableStrokeId({ strokes: ["s"], tokens: ["t"], texts: ["x"] }),
    ).toBeNull();
    expect(reshapableStrokeId(NO_ITEMS)).toBeNull();
  });
});

describe("onlyItem", () => {
  it("finds a token only when nothing else is selected", () => {
    expect(onlyItem(oneItem("tokens", "t"), "tokens")).toBe("t");
    expect(onlyItem(oneItem("tokens", "t"), "strokes")).toBeNull();
    expect(
      onlyItem({ strokes: [], tokens: ["t", "u"], texts: [] }, "tokens"),
    ).toBeNull();
    expect(
      onlyItem({ strokes: [], tokens: ["t"], texts: ["x"] }, "tokens"),
    ).toBeNull();
  });
});

describe("isClickArea", () => {
  it("counts no frame or a tiny one as a click", () => {
    expect(isClickArea(null, 4)).toBe(true);
    expect(isClickArea({ x: 5, y: 5, width: 3, height: 2 }, 4)).toBe(true);
  });

  it("counts a frame drawn in either direction as a frame", () => {
    expect(isClickArea({ x: 5, y: 5, width: 4, height: 1 }, 4)).toBe(false);
    expect(isClickArea({ x: 5, y: 5, width: 1, height: 4 }, 4)).toBe(false);
    expect(isClickArea({ x: 5, y: 5, width: 0, height: 30 }, 4)).toBe(false);
  });

  it("allows a larger click distance for a finger", () => {
    expect(isClickArea({ x: 5, y: 5, width: 9, height: 7 }, 10)).toBe(true);
    expect(isClickArea({ x: 5, y: 5, width: 10, height: 2 }, 10)).toBe(false);
  });
});

describe("cellRect", () => {
  it("covers exactly the cell, also left of and above the origin", () => {
    expect(cellRect({ x: 2, y: -1 })).toEqual({
      x: 2 * CELL_SIZE,
      y: -CELL_SIZE,
      width: CELL_SIZE,
      height: CELL_SIZE,
    });
  });
});

describe("clipBounds", () => {
  const stroke = { color: "#000000", points: [-30, 10, 20, 400] };

  it("spans the strokes when there are only strokes", () => {
    expect(
      clipBounds({ cells: [], tokens: [], strokes: [stroke], texts: [] }),
    ).toEqual({
      x: -30,
      y: 10,
      width: 50,
      height: 390,
    });
  });

  it("spans texts too, also when there are only texts", () => {
    const text = {
      text: "Trap",
      x: 100,
      y: 500,
      width: 40,
      height: 25,
      color: "#ff0000",
      fontSize: TEXT_FONT_SIZES.M,
    };
    expect(
      clipBounds({ cells: [], tokens: [], strokes: [], texts: [text] }),
    ).toEqual({ x: 100, y: 500, width: 40, height: 25 });
    expect(
      clipBounds({ cells: [], tokens: [], strokes: [stroke], texts: [text] }),
    ).toEqual({ x: -30, y: 10, width: 170, height: 515 });
  });

  it("spans only cells and tokens when there are any", () => {
    const clip = {
      cells: [{ x: 1, y: 2, color: "#ff0000" }],
      tokens: [
        {
          name: "Ogre",
          image: "",
          x: 3,
          y: 0,
          size: 2,
          effects: [],
          marks: [],
        },
      ],
      strokes: [stroke],
      texts: [],
    };
    expect(clipBounds(clip)).toEqual({
      x: CELL_SIZE,
      y: 0,
      width: 4 * CELL_SIZE,
      height: 3 * CELL_SIZE,
    });
  });
});

describe("linesBounds", () => {
  it("spans all points of all lines", () => {
    expect(
      linesBounds([
        [10, 40, 30, 20],
        [50, 5, 15, 60],
      ]),
    ).toEqual({ x: 10, y: 5, width: 40, height: 55 });
  });

  it("spans a line of a single point", () => {
    expect(linesBounds([[5, 7, 5, 7]])).toEqual({
      x: 5,
      y: 7,
      width: 0,
      height: 0,
    });
  });

  it("refuses lines without points", () => {
    expect(() => linesBounds([])).toThrow("without points");
  });
});

describe("squaresBounds", () => {
  it("spans the cells of the squares", () => {
    expect(squaresBounds([{ x: 1, y: 2, size: 1 }])).toEqual({
      x: CELL_SIZE,
      y: 2 * CELL_SIZE,
      width: CELL_SIZE,
      height: CELL_SIZE,
    });
  });
});

describe("clipToMap", () => {
  it("keeps a box inside the map unchanged", () => {
    const box = { x: 10, y: 20, width: 30, height: 40 };
    expect(clipToMap(box, defaultMap)).toEqual(box);
  });

  it("cuts off the parts outside the map", () => {
    expect(
      clipToMap(
        { x: -10, y: mapHeight - 20, width: 50, height: 100 },
        defaultMap,
      ),
    ).toEqual({ x: 0, y: mapHeight - 20, width: 40, height: 20 });
  });

  it("returns null for a box completely outside the map", () => {
    expect(
      clipToMap({ x: mapWidth + 1, y: 0, width: 10, height: 10 }, defaultMap),
    ).toBeNull();
  });

  it("returns null for a box that only touches the map's edge", () => {
    expect(
      clipToMap({ x: mapWidth, y: 0, width: 10, height: 10 }, defaultMap),
    ).toBeNull();
    expect(
      clipToMap({ x: 0, y: mapHeight, width: 10, height: 10 }, defaultMap),
    ).toBeNull();
  });
});

describe("pixelOffset", () => {
  const bounds = { x: 60, y: 60, width: 80, height: 80 };

  it("moves the top left corner to the position", () => {
    expect(pixelOffset(bounds, { x: 75, y: 33 }, defaultMap)).toEqual({
      dx: 15,
      dy: -27,
    });
  });

  it("keeps the bounds on the map", () => {
    expect(pixelOffset(bounds, { x: -1000, y: mapHeight }, defaultMap)).toEqual(
      {
        dx: -60,
        dy: mapHeight - 140,
      },
    );
  });

  it("puts lines larger than the map at the position", () => {
    const wide = { x: 10, y: 60, width: mapWidth + 100, height: 80 };
    expect(pixelOffset(wide, { x: 300, y: -1000 }, defaultMap)).toEqual({
      dx: 290,
      dy: -60,
    });
  });

  it("keeps lines as wide as the map on it", () => {
    const fitting = { x: 10, y: 60, width: mapWidth, height: 80 };
    expect(pixelOffset(fitting, { x: 300, y: 60 }, defaultMap)).toEqual({
      dx: -10,
      dy: 0,
    });
  });
});

describe("maps that do not start at zero", () => {
  const map = { x: -4, y: -2, columns: 10, rows: 10 };

  it("clips a box to the map's left and top edge", () => {
    expect(
      clipToMap({ x: -500, y: -500, width: 1000, height: 1000 }, map),
    ).toEqual({ x: -200, y: -100, width: 500, height: 500 });
  });

  it("lets areas and lines move into negative coordinates", () => {
    const area = { x: 0, y: 0, width: 50, height: 50 };
    expect(cellOffset(area, { x: -1000, y: -1000 }, map)).toEqual({
      dx: -4,
      dy: -2,
    });
    expect(pixelOffset(area, { x: -1000, y: -1000 }, map)).toEqual({
      dx: -200,
      dy: -100,
    });
  });
});

describe("roundToCells", () => {
  it("rounds a pixel offset to whole cells", () => {
    expect(roundToCells({ dx: 0.6 * CELL_SIZE, dy: -1.4 * CELL_SIZE })).toEqual(
      { dx: CELL_SIZE, dy: -CELL_SIZE },
    );
  });
});

describe("centeredOn", () => {
  it("lands a single token on the cell under the pointer", () => {
    const token = { x: 0, y: 0, width: CELL_SIZE, height: CELL_SIZE };
    for (const pointerX of [50, 74, 99]) {
      const target = centeredOn(token, { x: pointerX, y: 120 });
      expect(cellOffset(token, target, defaultMap)).toEqual({ dx: 1, dy: 2 });
    }
  });

  it("puts the middle of a block under the pointer", () => {
    const block = { x: 0, y: 0, width: 3 * CELL_SIZE, height: 2 * CELL_SIZE };
    const target = centeredOn(block, {
      x: 5 * CELL_SIZE + 10,
      y: 5 * CELL_SIZE + 10,
    });
    expect(cellOffset(block, target, defaultMap)).toEqual({ dx: 4, dy: 4 });
  });
});

describe("cellPasteTarget", () => {
  const area = { x: 60, y: 60, width: 80, height: 80 };

  it("moves the copy by whole cells wherever the pointer is inside a cell", () => {
    for (const pointer of [
      { x: 101, y: 101 },
      { x: 149, y: 149 },
    ]) {
      const target = cellPasteTarget(area, pointer);
      expect(cellOffset(area, target, defaultMap)).toEqual({ dx: 1, dy: 1 });
    }
  });
});

describe("cellOffset", () => {
  const area = { x: 60, y: 60, width: 80, height: 80 };

  it("rounds the dragged position to whole cells", () => {
    expect(
      cellOffset(
        area,
        { x: 60 + 1.4 * CELL_SIZE, y: 60 - 0.6 * CELL_SIZE },
        defaultMap,
      ),
    ).toEqual({
      dx: 1,
      dy: -1,
    });
  });

  it("keeps the area on the map", () => {
    expect(
      cellOffset(area, { x: -1000, y: mapHeight + 1000 }, defaultMap),
    ).toEqual({
      dx: -1,
      dy: Math.floor((mapHeight - 140) / CELL_SIZE),
    });
    expect(cellOffset(area, { x: mapWidth, y: -1000 }, defaultMap).dx).toBe(
      Math.floor((mapWidth - 140) / CELL_SIZE),
    );
  });
});

describe("gridBounds", () => {
  const stroke = { color: "#000000", points: [-30, 10, 20, 400] };

  it("spans only cells and tokens", () => {
    const cell = { x: 1, y: 2, color: "#ff0000" };
    const token = {
      name: "Ogre",
      image: "",
      x: 3,
      y: 0,
      size: 2,
      effects: [],
      marks: [],
    };
    expect(
      gridBounds({
        cells: [cell],
        tokens: [token],
        strokes: [stroke],
        texts: [],
      }),
    ).toEqual({ x: 50, y: 0, width: 200, height: 150 });
  });

  it("is null without cells and tokens", () => {
    expect(
      gridBounds({ cells: [], tokens: [], strokes: [stroke], texts: [] }),
    ).toBeNull();
  });
});

describe("frameOffset", () => {
  const frame = { x: 0, y: 0, width: mapWidth - 50, height: mapHeight - 50 };
  const token = { x: 100, y: 100, width: 50, height: 50 };

  it("lets a large frame move as far as the tokens in it stay on the map", () => {
    expect(frameOffset(frame, { x: 500, y: 0 }, token, defaultMap)).toEqual({
      dx: 10,
      dy: 0,
    });
    expect(
      frameOffset(frame, { x: 2000, y: -2000 }, token, defaultMap),
    ).toEqual({ dx: 17, dy: -2 });
  });

  it("moves a frame without cells or tokens freely in whole cells", () => {
    expect(frameOffset(frame, { x: 2000, y: -130 }, null, defaultMap)).toEqual({
      dx: 40,
      dy: -3,
    });
  });
});
