import { describe, expect, it } from "vitest";
import { isShifted, moveOf, shiftedArea } from "./areaMoves";

const area = { x: 0, y: 50, width: 100, height: 50 };

describe("isShifted", () => {
  it("tells a dragged area from one that stays", () => {
    expect(isShifted({ dx: 0, dy: 0 })).toBe(false);
    expect(isShifted({ dx: 1, dy: 0 })).toBe(true);
    expect(isShifted({ dx: 0, dy: -1 })).toBe(true);
  });
});

describe("shiftedArea", () => {
  it("moves the area by whole cells", () => {
    expect(shiftedArea({ area, dx: 2, dy: -1 })).toEqual({
      x: 100,
      y: 0,
      width: 100,
      height: 50,
    });
  });
});

describe("moveOf", () => {
  const first = { area, dx: 1, dy: 0 };
  const second = { area: { ...area, x: 500 }, dx: 0, dy: 1 };

  it("finds the first move whose area holds the item", () => {
    expect(moveOf([first, second], () => true)).toBe(first);
    expect(moveOf([first, second], (a) => a.x === 500)).toBe(second);
    expect(moveOf([first, second], () => false)).toBeUndefined();
  });
});
