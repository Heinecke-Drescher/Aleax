import { describe, expect, it } from "vitest";
import { Awareness } from "y-protocols/awareness";
import * as Y from "yjs";
import { setAwarenessFields } from "./useAwarenessFields";

describe("setAwarenessFields", () => {
  it("sends fields that change together as one update", () => {
    const awareness = new Awareness(new Y.Doc());
    awareness.setLocalState({ name: "Ann", measure: null, drag: null });
    let updates = 0;
    awareness.on("update", () => updates++);

    setAwarenessFields(awareness, {
      measure: { size: 1 },
      drag: { tokens: [] },
    });

    expect(updates).toBe(1);
    expect(awareness.getLocalState()).toEqual({
      name: "Ann",
      measure: { size: 1 },
      drag: { tokens: [] },
    });
    awareness.destroy();
  });

  it("keeps an emptied local state empty", () => {
    const awareness = new Awareness(new Y.Doc());
    awareness.setLocalState(null);
    setAwarenessFields(awareness, { measure: null });
    expect(awareness.getLocalState()).toBeNull();
    awareness.destroy();
  });
});
