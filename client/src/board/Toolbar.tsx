import {
  ActionIcon,
  ColorSwatch,
  Divider,
  Group,
  Popover,
  Stack,
  Tooltip,
  useMantineTheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconBucketDroplet,
  IconCircle,
  IconCone,
  IconEraser,
  IconEye,
  IconEyeOff,
  IconLine,
  IconPencil,
  IconPointer,
  IconRectangle,
  IconRuler,
} from "@tabler/icons-react";
import {
  FLOATING_BAR_SPACE,
  FLOATING_GAP,
  FLOATING_PADDING,
  FloatingPanel,
} from "../FloatingPanel";
import { usePlayer } from "../player/PlayerContext";
import { PAINT_COLORS, paintColorValue, type PaintColor } from "./paintColors";
import type { TextFontSize } from "../room/texts";
import { TextToolButton } from "./texts/TextToolButton";
import { CHOICE_FLAP_HEIGHT } from "./ChoiceFlap";
import {
  ToolGroupButton,
  type ToolButton,
  type ToolGroup,
} from "./ToolGroupButton";
import { ToolTooltipLabel } from "./ToolTooltipLabel";
import type { Tool } from "./tools/tool";
import type { ReactNode, Ref } from "react";
import { useWideLayout } from "../theme";

export const TOOLBAR_SPACE = FLOATING_BAR_SPACE + CHOICE_FLAP_HEIGHT;

const MAP_TOOLS: ToolButton[] = [
  {
    tool: "select",
    label: "Select and move",
    icon: IconPointer,
    hint: "Right-click for the menu, double-click to ping",
  },
  { tool: "measure", label: "Measure distance", icon: IconRuler },
];

const ERASER_TOOL: ToolButton = {
  tool: "eraser",
  label: "Erase",
  icon: IconEraser,
};

const DRAW_TOOLS: ToolGroup = [
  {
    tool: "line",
    label: "Draw lines",
    option: "Straight line",
    icon: IconLine,
  },
  { tool: "pen", label: "Draw", option: "Freehand", icon: IconPencil },
  { tool: "paint", label: "Paint cells", icon: IconBucketDroplet },
];

const SHAPE_TOOLS: ToolGroup = [
  { tool: "rectangle", label: "Rectangle area", icon: IconRectangle },
  { tool: "circle", label: "Circle area", icon: IconCircle },
  { tool: "cone", label: "Cone area", icon: IconCone },
];

const FOG_TOOLS: ToolGroup = [
  { tool: "hide", label: "Hide under fog", icon: IconEyeOff },
  { tool: "reveal", label: "Reveal fog", icon: IconEye },
];

interface ToolbarProps {
  ref: Ref<HTMLDivElement>;
  axisShift: number;
  // Buttons that do not belong to the map, after the tools.
  end: ReactNode;
  activeTool: Tool;
  onToolChange: (tool: Tool) => void;
  activeColor: PaintColor;
  onColorChange: (color: PaintColor) => void;
  textSize: TextFontSize;
  onTextSizeChange: (size: TextFontSize) => void;
}

export function Toolbar({
  ref,
  axisShift,
  end,
  activeTool,
  onToolChange,
  activeColor,
  onColorChange,
  textSize,
  onTextSizeChange,
}: ToolbarProps) {
  const theme = useMantineTheme();
  const { isDm } = usePlayer();
  const [isPicking, picking] = useDisclosure();
  // A narrow screen, e.g. a phone, leaves out most dividers to fit all tools.
  const isWide = useWideLayout();

  function toolGroup(tools: ToolGroup, choiceLabel: string) {
    return (
      <ToolGroupButton
        tools={tools}
        choiceLabel={choiceLabel}
        activeTool={activeTool}
        onToolChange={onToolChange}
      />
    );
  }

  // Icons speak for themselves, so only a hint at what no button shows gets a tooltip.
  function toolButton({ tool, label, icon: ToolIcon, hint }: ToolButton) {
    const button = (
      <ActionIcon
        key={tool}
        variant={tool === activeTool ? "filled" : "subtle"}
        size="lg"
        aria-label={label}
        onClick={() => onToolChange(tool)}
      >
        <ToolIcon size={20} />
      </ActionIcon>
    );
    if (!hint) return button;
    return (
      <Tooltip
        key={tool}
        label={<ToolTooltipLabel label={label} hint={hint} />}
        position="bottom"
      >
        {button}
      </Tooltip>
    );
  }

  return (
    <FloatingPanel
      ref={ref}
      pos="absolute"
      top={FLOATING_GAP}
      left={`calc(50% - ${axisShift}px)`}
      style={{ transform: "translateX(-50%)" }}
      p={FLOATING_PADDING}
    >
      <Tooltip.Group>
        <Group gap={4} wrap="nowrap">
          {MAP_TOOLS.map(toolButton)}
          <Divider orientation="vertical" />
          {toolGroup(DRAW_TOOLS, "Drawing tools")}
          {toolButton(ERASER_TOOL)}
          <TextToolButton
            isActive={activeTool === "text"}
            onSelect={() => onToolChange("text")}
            size={textSize}
            onSizeChange={onTextSizeChange}
          />
          {isWide && <Divider orientation="vertical" />}
          {toolGroup(SHAPE_TOOLS, "Area shapes")}
          <Popover
            opened={isPicking}
            onDismiss={picking.close}
            position="bottom"
            shadow="md"
          >
            <Popover.Target>
              <ActionIcon
                variant="subtle"
                size="lg"
                aria-label={`Color: ${activeColor}`}
                onClick={picking.toggle}
              >
                <ColorSwatch
                  component="span"
                  color={paintColorValue(theme, activeColor)}
                  size={24}
                />
              </ActionIcon>
            </Popover.Target>
            <Popover.Dropdown p={6}>
              <Stack gap={6}>
                {PAINT_COLORS.filter((color) => color !== activeColor).map(
                  (color) => (
                    <ColorSwatch
                      key={color}
                      component="button"
                      color={paintColorValue(theme, color)}
                      size={24}
                      aria-label={`Use ${color}`}
                      onClick={() => {
                        onColorChange(color);
                        picking.close();
                      }}
                    />
                  ),
                )}
              </Stack>
            </Popover.Dropdown>
          </Popover>
          {isDm && (
            <>
              {isWide && <Divider orientation="vertical" />}
              {toolGroup(FOG_TOOLS, "Fog tools")}
            </>
          )}
          {end}
        </Group>
      </Tooltip.Group>
    </FloatingPanel>
  );
}
