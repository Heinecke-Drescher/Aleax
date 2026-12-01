import { describe, expect, it } from "vitest";
import {
  areaHolder,
  tokenHolders,
  toSelectedArea,
  toSelectedTokens,
} from "./selections";

const area = { x: -50, y: 10, width: 120, height: 0 };
const shift = { dx: -2, dy: 3 };

describe("toSelectedArea", () => {
  const state = { name: "Ann", color: "blue", selection: { area, shift } };

  it("reads a player's selected area and how far it is dragged", () => {
    expect(toSelectedArea(7, state)).toEqual({
      clientId: 7,
      name: "Ann",
      color: "blue",
      area,
      shift,
    });
  });

  it("ignores players without an area", () => {
    expect(toSelectedArea(7, { name: "Ann", color: "blue" })).toBeNull();
    expect(toSelectedArea(7, { ...state, selection: null })).toBeNull();
    expect(
      toSelectedArea(7, { ...state, selection: { tokens: ["a"] } }),
    ).toBeNull();
  });

  it("ignores malformed states", () => {
    const withArea = (changes: object) => ({
      ...state,
      selection: { area: { ...area, ...changes }, shift },
    });
    const withShift = (changes: object) => ({
      ...state,
      selection: { area, shift: { ...shift, ...changes } },
    });
    expect(toSelectedArea(7, null)).toBeNull();
    expect(toSelectedArea(7, { ...state, name: 3 })).toBeNull();
    expect(toSelectedArea(7, { ...state, color: "plaid" })).toBeNull();
    expect(toSelectedArea(7, withArea({ x: "1" }))).toBeNull();
    expect(toSelectedArea(7, withArea({ y: NaN }))).toBeNull();
    expect(toSelectedArea(7, withArea({ width: undefined }))).toBeNull();
    expect(toSelectedArea(7, withArea({ height: Infinity }))).toBeNull();
    expect(toSelectedArea(7, withArea({ width: -1 }))).toBeNull();
    expect(toSelectedArea(7, withArea({ height: -1 }))).toBeNull();
    expect(toSelectedArea(7, { ...state, selection: { area } })).toBeNull();
    expect(toSelectedArea(7, withShift({ dx: 0.5 }))).toBeNull();
    expect(toSelectedArea(7, withShift({ dy: "1" }))).toBeNull();
    expect(toSelectedArea(7, withShift({ dx: Infinity }))).toBeNull();
  });
});

describe("toSelectedTokens", () => {
  const state = { name: "Ann", color: "blue", selection: { tokens: ["a"] } };

  it("reads the tokens a player selected", () => {
    expect(toSelectedTokens(7, state)).toEqual({
      color: "blue",
      tokens: ["a"],
    });
  });

  it("ignores players without selected tokens", () => {
    expect(toSelectedTokens(7, { ...state, selection: null })).toBeNull();
    expect(toSelectedTokens(7, { ...state, selection: { area } })).toBeNull();
  });

  it("ignores malformed states", () => {
    expect(toSelectedTokens(7, null)).toBeNull();
    expect(toSelectedTokens(7, { ...state, color: "plaid" })).toBeNull();
    expect(
      toSelectedTokens(7, { ...state, selection: { tokens: "a" } }),
    ).toBeNull();
    expect(
      toSelectedTokens(7, { ...state, selection: { tokens: ["a", 1] } }),
    ).toBeNull();
  });
});

describe("areaHolder", () => {
  const selected = (color: "red" | "green", x: number) => ({
    clientId: 1,
    name: "Ann",
    color,
    area: { x, y: 0, width: 100, height: 100 },
    shift: { dx: 0, dy: 0 },
  });
  const areas = [selected("red", 0), selected("green", 50)];

  it("gives a token the color of the first area touching it", () => {
    expect(areaHolder(areas, { x: 1, y: 0, size: 1 })).toBe("red");
    expect(areaHolder(areas, { x: 2, y: 1, size: 1 })).toBe("green");
    expect(areaHolder(areas, { x: -2, y: 0, size: 2 })).toBeUndefined();
    expect(areaHolder(areas, { x: -1, y: 0, size: 2 })).toBe("red");
  });
});

describe("tokenHolders", () => {
  it("gives each selected token the color of the first player holding it", () => {
    const holders = tokenHolders([
      { color: "red", tokens: ["a", "b"] },
      { color: "green", tokens: ["b", "c"] },
    ]);
    expect(holders).toEqual(
      new Map([
        ["a", "red"],
        ["b", "red"],
        ["c", "green"],
      ]),
    );
  });
});
