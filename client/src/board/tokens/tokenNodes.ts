import type { Group } from "konva/lib/Group";
import type { Node } from "konva/lib/Node";
import type { Stage } from "konva/lib/Stage";
import type { IRect } from "konva/lib/types";

export const TOKEN_NAME = "token";
export const TOKEN_BODY_NAME = "token-body";
export function isOnToken(target: Node) {
  return target.findAncestors(`.${TOKEN_NAME}`, true).length > 0;
}

export function tokenIdAt(target: Node) {
  return target.findAncestor(`.${TOKEN_NAME}`, true)?.id() ?? null;
}

// A token whose details are shown beside where it lies on the screen.
export interface TokenCard {
  id: string;
  rect: IRect;
}

// The token may have been removed meanwhile.
export function tokenCardOf(stage: Stage, id: string): TokenCard | null {
  const body = stage.findOne<Group>(`#${id}`)?.findOne(`.${TOKEN_BODY_NAME}`);
  return body ? { id, rect: body.getClientRect() } : null;
}
