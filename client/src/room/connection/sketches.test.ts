import { describe, expect, it } from "vitest";
import { toSketch } from "./sketches";

const shape = { kind: "circle", from: { x: 0, y: 0 }, to: { x: 100, y: 0 } };
const line = [0, 0, 50, 100];
const withSketch = (sketch: unknown) => ({
  name: "Ann",
  color: "blue",
  sketch,
});

describe("toSketch", () => {
  it("reads a shape being drawn", () => {
    const sketch = { color: "#f00", overFog: false, shape };
    expect(toSketch(7, withSketch(sketch))).toEqual({ clientId: 7, ...sketch });
  });

  it("reads a line being drawn", () => {
    const sketch = { color: "#f00", overFog: true, line };
    expect(toSketch(7, withSketch(sketch))).toEqual({ clientId: 7, ...sketch });
  });

  it("ignores players drawing nothing", () => {
    expect(toSketch(7, { name: "Ann", color: "blue" })).toBeNull();
    expect(toSketch(7, withSketch(null))).toBeNull();
  });

  it("ignores malformed sketches", () => {
    const valid = { color: "#f00", overFog: false };
    expect(toSketch(7, null)).toBeNull();
    expect(toSketch(7, withSketch({ ...valid, color: 3, line }))).toBeNull();
    expect(toSketch(7, withSketch({ ...valid, overFog: 1, line }))).toBeNull();
    expect(toSketch(7, withSketch(valid))).toBeNull();
    expect(
      toSketch(7, withSketch({ ...valid, shape: { ...shape, kind: "star" } })),
    ).toBeNull();
    expect(
      toSketch(
        7,
        withSketch({ ...valid, shape: { ...shape, to: shape.from } }),
      ),
    ).toBeNull();
    expect(
      toSketch(7, withSketch({ ...valid, line: [0, 0, 50, 100, 0, 0] })),
    ).toBeNull();
    expect(
      toSketch(7, withSketch({ ...valid, line: [0, 0, NaN, 1] })),
    ).toBeNull();
  });

  it("keeps only the known fields", () => {
    const sketch = { color: "#f00", overFog: false, line, extra: "x" };
    expect(toSketch(7, withSketch(sketch))).toEqual({
      clientId: 7,
      color: "#f00",
      overFog: false,
      line,
    });
  });
});
