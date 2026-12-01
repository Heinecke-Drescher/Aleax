import { ActionIcon, SimpleGrid, Tooltip } from "@mantine/core";
import { IconZoomIn, IconZoomOut, IconZoomScan } from "@tabler/icons-react";
import {
  FLOATING_GAP,
  FLOATING_PADDING,
  FloatingPanel,
} from "../FloatingPanel";
import { FullscreenButton } from "./FullscreenButton";
import { UndoButtons } from "./UndoButtons";

interface ViewControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitMap: () => void;
}

export function ViewControls({
  onZoomIn,
  onZoomOut,
  onFitMap,
}: ViewControlsProps) {
  // The same place on every layout, as narrow ones keep the lower right corner for the tokens.
  // Two rows of three keep it narrow beside them. Undo, used most, sits in the lower row away from
  // the screen's edge, near a right thumb; fit map and full screen, used less, at the edge.
  return (
    <FloatingPanel
      pos="absolute"
      bottom={FLOATING_GAP}
      left={FLOATING_GAP}
      p={FLOATING_PADDING}
    >
      <SimpleGrid cols={3} spacing={4} verticalSpacing={4}>
        <Tooltip label="Fit map (Shift+1)" position="top">
          <ActionIcon
            variant="subtle"
            color="gray"
            size="lg"
            aria-label="Fit map"
            onClick={onFitMap}
          >
            <IconZoomScan size={20} />
          </ActionIcon>
        </Tooltip>
        <Tooltip label="Zoom out (wheel)" position="top">
          <ActionIcon
            variant="subtle"
            color="gray"
            size="lg"
            aria-label="Zoom out"
            onClick={onZoomOut}
          >
            <IconZoomOut size={20} />
          </ActionIcon>
        </Tooltip>
        <Tooltip label="Zoom in (wheel)" position="top">
          <ActionIcon
            variant="subtle"
            color="gray"
            size="lg"
            aria-label="Zoom in"
            onClick={onZoomIn}
          >
            <IconZoomIn size={20} />
          </ActionIcon>
        </Tooltip>
        {/* An empty cell where full screen is missing, so undo keeps its place. */}
        {document.fullscreenEnabled ? <FullscreenButton /> : <span />}
        <UndoButtons />
      </SimpleGrid>
    </FloatingPanel>
  );
}
