import { describe, expect, it } from "vitest";
import { strokeTouches } from "./strokeTouches";

const area = { x: 0, y: 0, width: 10, height: 10 };

function line(...points: number[]) {
  return { color: "#000", points };
}

describe("strokeTouches", () => {
  it("tells whether a line crosses the area", () => {
    expect(strokeTouches(line(-5, 5, 15, 5), area)).toBe(true);
    expect(strokeTouches(line(20, 20, 30, 30), area)).toBe(false);
  });

  it.each([
    ["a level line above the area", line(-5, -1, 15, -1)],
    ["an upright line beside the area", line(11, -5, 11, 15)],
    [
      "a line that stops short of the area",
      line(60, 5, 90, 5),
      { ...area, x: 100 },
    ],
  ])("does not count %s", (_, stroke, target = area) => {
    expect(strokeTouches(stroke, target)).toBe(false);
  });

  it.each([
    ["a line along the edge of the area", line(-5, 0, 15, 0)],
    ["a line through a corner of the area", line(-5, 5, 5, -5)],
  ])("counts %s", (_, stroke) => {
    expect(strokeTouches(stroke, area)).toBe(true);
  });

  it("refuses a stroke of a single point", () => {
    expect(() => strokeTouches(line(5, 5), area)).toThrow(
      "at least two points",
    );
  });
});
