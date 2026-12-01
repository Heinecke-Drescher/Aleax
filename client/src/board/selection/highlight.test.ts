import { describe, expect, it } from "vitest";
import { OUTLINE_WIDTH, outlineScale } from "./highlight";

describe("outlineScale", () => {
  it("keeps the full outline from 100 % zoom on", () => {
    expect(outlineScale(1)).toBe(1);
    expect(outlineScale(4)).toBe(1);
  });

  it("thins the outline with the item when zoomed out", () => {
    expect(outlineScale(0.5)).toBe(0.5);
  });

  it("never thins the outline below 1 px", () => {
    expect(OUTLINE_WIDTH * outlineScale(0.25)).toBe(1);
  });
});
