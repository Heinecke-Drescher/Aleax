import { beforeEach, describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createRoom, type Room } from "./createRoom";
import { NEW_MARK } from "./marks";
import type { AreaShape } from "./shapes";
import { TEXT_FONT_SIZES } from "./texts";
import { IMAGE, only } from "./testRoom";

type Action = (room: Room) => void;

const TEXT = {
  text: "Trap",
  x: 60,
  y: 70,
  width: 40,
  height: 25,
  color: "#ff0000",
  fontSize: TEXT_FONT_SIZES.M,
};
const RECTANGLE: AreaShape = {
  kind: "rectangle",
  from: { x: 0, y: 0 },
  to: { x: 50, y: 50 },
};
const CELLS = [
  { x: 5, y: 5 },
  { x: 6, y: 5 },
] as const;

const addToken: Action = (r) => r.addToken("Goblin", IMAGE, { x: 3, y: 3 });
const addScene: Action = (r) => r.addScene();
const setMapImage: Action = (r) =>
  r.setMapImage(IMAGE, { width: 2400, height: 1600 });

function sceneOtherThanActive(r: Room) {
  const active = r.activeSceneId();
  return only([...r.scenesMap.keys()].filter((id) => id !== active));
}

function otherMap() {
  const other = createRoom(new Y.Doc());
  other.addToken("Goblin", IMAGE, { x: 1, y: 1 });
  return other.exportMap();
}

// Name, action, and what the room needs before it.
type Case = [string, Action, Action?];

const startsOwnStep: Case[] = [
  ["adding a shape", (r) => r.addShape("#000000", RECTANGLE, false)],
  [
    "clearing the drawings",
    (r) => r.clearDrawings(),
    (r) => r.addStroke("#000000", [0, 0, 10, 10]),
  ],
  ["adding a token", addToken],
  [
    "adding a mark",
    (r) => r.addMark(only(r.tokensMap.keys()), NEW_MARK),
    addToken,
  ],
  ["hiding cells", (r) => r.hideCells(...CELLS)],
  [
    "revealing cells",
    (r) => r.revealCells(...CELLS),
    (r) => r.hideCells(...CELLS),
  ],
  ["adding a text", (r) => r.addText(TEXT)],
];

const isOwnStep: Case[] = [
  ["setting the background", (r) => r.setBackground(IMAGE)],
  [
    "removing the background",
    (r) => r.removeBackground(),
    (r) => r.setBackground(IMAGE),
  ],
  ["saving the only scene", (r) => r.saveOnlyScene()],
  ["adding a scene", addScene],
  [
    "renaming a scene",
    (r) => r.renameScene(only(r.scenesMap.keys()), "Cave"),
    (r) => r.saveOnlyScene(),
  ],
  [
    "switching the scene",
    (r) => r.switchScene(sceneOtherThanActive(r)),
    addScene,
  ],
  [
    "deleting a scene that is not shown",
    (r) => r.deleteScene(sceneOtherThanActive(r)),
    addScene,
  ],
  ["setting a map image", setMapImage],
  ["scaling the map image", (r) => r.scaleMapImage(30), setMapImage],
  ["removing the map image", (r) => r.removeMapImage(), setMapImage],
  ["importing a map", (r) => r.importMap(otherMap())],
];

let room: Room;

beforeEach(() => {
  room = createRoom(new Y.Doc());
});

// A stroke of the paint brush marks no undo step of its own, so it joins any change that does not
// close its step on its side.
function paint() {
  room.paintCell(0, 0, "#123456");
}

function snapshot() {
  return room.doc.toJSON();
}

describe("undo steps", () => {
  it.each([...startsOwnStep, ...isOwnStep])(
    "keeps %s apart from a paint stroke just before it",
    (_, action, prepare) => {
      prepare?.(room);
      paint();
      const before = snapshot();
      action(room);
      expect(snapshot()).not.toEqual(before);
      room.undo();
      expect(snapshot()).toEqual(before);
    },
  );

  it.each(isOwnStep)(
    "keeps %s apart from a paint stroke just after it",
    (_, action, prepare) => {
      prepare?.(room);
      action(room);
      const after = snapshot();
      paint();
      room.undo();
      expect(snapshot()).toEqual(after);
    },
  );
});
