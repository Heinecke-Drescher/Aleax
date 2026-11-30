import { useMantineTheme } from "@mantine/core";
import { Group, Label, Tag, Text } from "react-konva";
import type { Awareness } from "../../room/connection/connectRoom";
import { toSelectedArea } from "../../room/connection/selections";
import { useAwareness } from "../../room/connection/useAwareness";
import { useStageZoom } from "../useStageZoom";
import { DashedFrame } from "./DashedFrame";

interface OthersAreasProps {
  awareness: Awareness | null;
}

// The name tells a player in blue apart from the own selection, also without telling colors apart.
export function OthersAreas({ awareness }: OthersAreasProps) {
  const theme = useMantineTheme();
  const areas = useAwareness(awareness, toSelectedArea);
  const { groupRef, zoom } = useStageZoom();

  return (
    <Group ref={groupRef} listening={false}>
      {areas.map(({ clientId, name, color: colorName, area }) => {
        const color = theme.colors[colorName][6];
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
