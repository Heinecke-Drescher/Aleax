import { useMantineTheme } from "@mantine/core";
import { Group, Label, Tag, Text } from "react-konva";
import { shiftedArea } from "../../room/areaMoves";
import type { SelectedArea } from "../../room/connection/selections";
import { useStageZoom } from "../useStageZoom";
import { DashedFrame } from "./DashedFrame";

interface OthersAreasProps {
  areas: readonly SelectedArea[];
}

// The name tells whose area it is, also to players sharing a color or not telling colors apart.
export function OthersAreas({ areas }: OthersAreasProps) {
  const theme = useMantineTheme();
  const { groupRef, zoom } = useStageZoom();

  return (
    <Group ref={groupRef} listening={false}>
      {areas.map(({ clientId, name, color: colorName, area: from, shift }) => {
        const color = theme.colors[colorName][6];
        const area = shiftedArea({ area: from, ...shift });
        return (
          <Group key={clientId} x={area.x} y={area.y}>
            <DashedFrame
              width={area.width}
              height={area.height}
              color={color}
            />
            <Label y={-22 / zoom} scaleX={1 / zoom} scaleY={1 / zoom}>
              <Tag fill={color} cornerRadius={4} />
              <Text text={name} fill="white" fontSize={12} padding={4} />
            </Label>
          </Group>
        );
      })}
    </Group>
  );
}
