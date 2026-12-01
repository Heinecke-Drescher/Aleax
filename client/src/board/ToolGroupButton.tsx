import { ActionIcon, Button, Stack } from "@mantine/core";
import type { Icon } from "@tabler/icons-react";
import { useState } from "react";
import { ChoiceFlap } from "./ChoiceFlap";
import type { Tool } from "./tools/tool";

export interface ToolButton {
  tool: Tool;
  label: string;
  icon: Icon;
  // Shown below the label, for what the tool does that no button shows.
  hint?: string;
  // The name in a group's choice, where it differs from the label.
  option?: string;
}

// The first one is shown until another is chosen.
export type ToolGroup = readonly [ToolButton, ...ToolButton[]];

interface ToolGroupButtonProps {
  tools: ToolGroup;
  choiceLabel: string;
  activeTool: Tool;
  onToolChange: (tool: Tool) => void;
}

// The button picks the shown tool, its flap opens the choice. No tooltip, as the choice names
// every tool.
export function ToolGroupButton({
  tools,
  choiceLabel,
  activeTool,
  onToolChange,
}: ToolGroupButtonProps) {
  const [lastTool, setLastTool] = useState(tools[0]);
  const active = tools.find(({ tool }) => tool === activeTool);
  const shown = active ?? lastTool;
  const { label, icon: ShownIcon } = shown;

  return (
    <ChoiceFlap
      label={choiceLabel}
      choice={(close) => (
        <Stack gap={6}>
          {tools.map((toolButton) => (
            <Button
              key={toolButton.tool}
              variant={toolButton === shown ? "filled" : "subtle"}
              justify="flex-start"
              leftSection={<toolButton.icon size={20} />}
              onClick={() => {
                setLastTool(toolButton);
                onToolChange(toolButton.tool);
                close();
              }}
            >
              {toolButton.option ?? toolButton.label}
            </Button>
          ))}
        </Stack>
      )}
    >
      <ActionIcon
        variant={active ? "filled" : "subtle"}
        size="lg"
        aria-label={label}
        onClick={() => onToolChange(shown.tool)}
      >
        <ShownIcon size={20} />
      </ActionIcon>
    </ChoiceFlap>
  );
}
