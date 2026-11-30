import { describe, expect, it } from "vitest";
import { toPoints, validPoint } from "./points";

describe("toPoints", () => {
  it("pairs the values into points", () => {
    expect(toPoints([1, 2, 3, 4])).toEqual([
      { x: 1, y: 2 },
      { x: 3, y: 4 },
    ]);
  });

  it("refuses lists that are no points", () => {
    expect(() => toPoints([])).toThrow();
    expect(() => toPoints([1, 2, 3])).toThrow();
  });
});

describe("points from other players", () => {
  it("keeps only the coordinates of a point", () => {
    expect(validPoint({ x: 1, y: 2, extra: 3 })).toEqual({ x: 1, y: 2 });
  });

  it.each<[string, unknown]>([
    ["no object", 1],
    ["an x that is no number", { x: "1", y: 2 }],
    ["a y that is no number", { x: 1, y: "2" }],
  ])("rejects %s", (_, value) => {
    expect(validPoint(value)).toBeNull();
  });
});
