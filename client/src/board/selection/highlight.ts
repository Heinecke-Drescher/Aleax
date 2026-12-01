import { useComputedColorScheme, useMantineTheme } from "@mantine/core";
import { usePlayer } from "../../player/PlayerContext";
import { mapFillColor } from "../map/mapColors";

export const HIGHLIGHT_OPACITY = 0.4;

// Outlines of selected items, in screen pixels so they look the same at every zoom from 100 % on.
// They touch their item, because a gap shows every fraction of a pixel the item is drawn off by.
export const OUTLINE_WIDTH = 3;
export const OUTLINE_EDGE_WIDTH = 1;
export const OUTLINE_OUTSIDE = OUTLINE_WIDTH + OUTLINE_EDGE_WIDTH;

// Zoomed out, an item shrinks below its outline's fixed width, so the outline thins with it down
// to 1 px.
export function outlineScale(zoom: number) {
  return Math.min(1, Math.max(1 / OUTLINE_WIDTH, zoom));
}

// Everyone selects in their own color, so the own selection looks the same on every screen.
export function useHighlightColor() {
  const theme = useMantineTheme();
  const { color } = usePlayer();
  return theme.colors[color][6];
}

// The edge in the map's color keeps outlines visible on map images and highlighted cells.
export function useOutlineColors() {
  const theme = useMantineTheme();
  const colorScheme = useComputedColorScheme("light");
  return {
    color: useHighlightColor(),
    edge: mapFillColor(theme, colorScheme),
  };
}
