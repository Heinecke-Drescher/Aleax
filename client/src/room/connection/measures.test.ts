import { describe, expect, it } from "vitest";
import type { Square } from "../grid";
import { hidesMeasure, toMeasure } from "./measures";

describe("toMeasure", () => {
  const measure = { from: { x: -2, y: 3 }, to: { x: 4, y: 3 }, size: 2 };
  const state = { name: "Ann", color: "blue", measure };

  it("reads a player's ruler", () => {
    expect(toMeasure(7, state)).toEqual({
      clientId: 7,
      color: "blue",
      from: { x: -2, y: 3 },
      to: { x: 4, y: 3 },
      size: 2,
    });
  });

  it("ignores players without a ruler", () => {
    expect(toMeasure(7, { name: "Ann", color: "blue" })).toBeNull();
    expect(toMeasure(7, { ...state, measure: null })).toBeNull();
  });

  it("accepts the token sizes from 1 to 10", () => {
    expect(
      toMeasure(7, { ...state, measure: { ...measure, size: 1 } }),
    ).not.toBeNull();
    expect(
      toMeasure(7, { ...state, measure: { ...measure, size: 10 } }),
    ).not.toBeNull();
  });

  it("ignores malformed states", () => {
    const withMeasure = (changes: object) => ({
      ...state,
      measure: { ...measure, ...changes },
    });
    expect(toMeasure(7, null)).toBeNull();
    expect(toMeasure(7, { ...state, color: "plaid" })).toBeNull();
    expect(toMeasure(7, withMeasure({ from: { x: 1.5, y: 3 } }))).toBeNull();
    expect(toMeasure(7, withMeasure({ to: { x: 4, y: "3" } }))).toBeNull();
    expect(toMeasure(7, withMeasure({ to: null }))).toBeNull();
    expect(toMeasure(7, withMeasure({ from: undefined }))).toBeNull();
    expect(toMeasure(7, withMeasure({ size: 0 }))).toBeNull();
    expect(toMeasure(7, withMeasure({ size: 11 }))).toBeNull();
    expect(toMeasure(7, withMeasure({ size: 1.5 }))).toBeNull();
  });
});

describe("hidesMeasure", () => {
  const measure = { from: { x: 0, y: 0 }, to: { x: 5, y: 1 }, size: 2 };
  const hidingOnly =
    (hidden: Square) =>
    ({ x, y, size }: Square) =>
      x === hidden.x && y === hidden.y && size === hidden.size;

  it("hides a ruler whose start or end square is hidden", () => {
    expect(hidesMeasure(hidingOnly({ x: 0, y: 0, size: 2 }), measure)).toBe(
      true,
    );
    expect(hidesMeasure(hidingOnly({ x: 5, y: 1, size: 2 }), measure)).toBe(
      true,
    );
  });

  it("shows a ruler with both ends visible", () => {
    expect(hidesMeasure(hidingOnly({ x: 2, y: 0, size: 2 }), measure)).toBe(
      false,
    );
    expect(hidesMeasure(hidingOnly({ x: 0, y: 0, size: 1 }), measure)).toBe(
      false,
    );
  });
});
