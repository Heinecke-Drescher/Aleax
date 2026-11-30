import { describe, expect, it } from "vitest";
import { carriedPlaces, toDrag } from "./drags";

describe("toDrag", () => {
  const tokens = [
    { id: "a", x: -2, y: 3 },
    { id: "b", x: 0, y: 4 },
  ];
  const state = { name: "Ann", color: "blue", drag: { tokens } };

  it("reads where a player drags tokens", () => {
    expect(toDrag(7, state)).toEqual({ tokens });
  });

  it("ignores players who drag nothing", () => {
    expect(toDrag(7, { name: "Ann", color: "blue" })).toBeNull();
    expect(toDrag(7, { ...state, drag: null })).toBeNull();
  });

  it("ignores malformed states", () => {
    const withToken = (changes: object) => ({
      ...state,
      drag: { tokens: [tokens[0], { ...tokens[1], ...changes }] },
    });
    expect(toDrag(7, null)).toBeNull();
    expect(toDrag(7, { ...state, drag: { tokens: "a" } })).toBeNull();
    expect(
      toDrag(7, { ...state, drag: { tokens: [tokens[0], null] } }),
    ).toBeNull();
    expect(toDrag(7, withToken({ id: 1 }))).toBeNull();
    expect(toDrag(7, withToken({ x: 0.5 }))).toBeNull();
    expect(toDrag(7, withToken({ y: "4" }))).toBeNull();
    expect(toDrag(7, withToken({ y: undefined }))).toBeNull();
  });
});

describe("carriedPlaces", () => {
  it("collects the places of all dragged tokens by id", () => {
    const places = carriedPlaces([
      { tokens: [{ id: "a", x: 1, y: 2 }] },
      { tokens: [{ id: "b", x: -3, y: 0 }] },
    ]);
    expect(places).toEqual(
      new Map([
        ["a", { x: 1, y: 2 }],
        ["b", { x: -3, y: 0 }],
      ]),
    );
  });
});
