import { describe, expect, it } from "vitest";
import { OUTLINE_WIDTH, tokenRingScale } from "./highlight";

describe("tokenRingScale", () => {
  it("keeps the full ring from 100 % zoom on", () => {
    expect(tokenRingScale(1)).toBe(1);
    expect(tokenRingScale(4)).toBe(1);
  });

  it("thins the ring with the token when zoomed out", () => {
    expect(tokenRingScale(0.5)).toBe(0.5);
  });

  it("never thins the ring below 1 px", () => {
    expect(OUTLINE_WIDTH * tokenRingScale(0.25)).toBe(1);
  });
});
