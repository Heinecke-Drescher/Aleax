import { Group } from "react-konva";
import { useFogGuard } from "../../fog/useFogGuard";
import type { Sketch } from "../../room/connection/sketches";
import { useStageZoom } from "../useStageZoom";
import { ShapeSizeLabel } from "./ShapeSizeLabel";

// The labels lie above the fog, so players do not see one whose shape starts or ends under it.
export function SketchLabels({ sketches }: { sketches: readonly Sketch[] }) {
  const { groupRef, zoom } = useStageZoom();
  const { hidesPoints } = useFogGuard();

  return (
    <Group ref={groupRef} listening={false}>
      {sketches.map((sketch) => {
        if (!("shape" in sketch)) return null;
        const { from, to } = sketch.shape;
        if (hidesPoints([from.x, from.y, to.x, to.y])) return null;
        return (
          <ShapeSizeLabel
            key={sketch.clientId}
            shape={sketch.shape}
            zoom={zoom}
            color={sketch.color}
          />
        );
      })}
    </Group>
  );
}
