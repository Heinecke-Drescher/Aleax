import { ActionIcon, Badge, Popover, Text } from "@mantine/core";
import { IconCloudOff } from "@tabler/icons-react";
import { useWideLayout } from "../theme";

const WARNING = "Not connected. Changes are not saved yet.";

// Both keep their width, so the scene tabs give way and the warning stays readable.
// On narrow layouts the sentence would take the tabs' room, so an icon opens it.
export function ConnectionWarning() {
  const isWide = useWideLayout();
  if (isWide) {
    return (
      <Badge color="red" variant="light" style={{ flexShrink: 0 }}>
        {WARNING}
      </Badge>
    );
  }
  return (
    <Popover position="bottom" withArrow shadow="md">
      <Popover.Target>
        <ActionIcon
          variant="light"
          color="red"
          size="lg"
          style={{ flexShrink: 0 }}
          aria-label={WARNING}
        >
          <IconCloudOff size={20} />
        </ActionIcon>
      </Popover.Target>
      <Popover.Dropdown>
        <Text size="sm">{WARNING}</Text>
      </Popover.Dropdown>
    </Popover>
  );
}
