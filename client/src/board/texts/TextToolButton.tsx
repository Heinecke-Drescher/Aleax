import { ActionIcon, Stack, Text } from "@mantine/core";
import { IconTypography } from "@tabler/icons-react";
import {
  TEXT_FONT_SIZES,
  type TextFontSize,
  type TextSizeName,
} from "../../room/texts";
import { ChoiceFlap } from "../ChoiceFlap";

const SIZE_NAMES = Object.keys(TEXT_FONT_SIZES) as TextSizeName[];

function nameOf(size: TextFontSize) {
  const name = SIZE_NAMES.find((other) => TEXT_FONT_SIZES[other] === size);
  if (!name) throw new Error(`Unknown text size ${size}`);
  return name;
}

interface TextToolButtonProps {
  isActive: boolean;
  onSelect: () => void;
  size: TextFontSize;
  onSizeChange: (size: TextFontSize) => void;
}

export function TextToolButton({
  isActive,
  onSelect,
  size,
  onSizeChange,
}: TextToolButtonProps) {
  return (
    <ChoiceFlap
      label="Text size"
      choice={(close) => (
        <Stack gap={6}>
          {SIZE_NAMES.map((name) => (
            <ActionIcon
              key={name}
              variant={TEXT_FONT_SIZES[name] === size ? "filled" : "subtle"}
              size="lg"
              w="auto"
              px={6}
              aria-label={`Text size ${name}`}
              onClick={() => {
                onSizeChange(TEXT_FONT_SIZES[name]);
                close();
              }}
            >
              <Text fw={700}>{name}</Text>
            </ActionIcon>
          ))}
        </Stack>
      )}
    >
      <ActionIcon
        variant={isActive ? "filled" : "subtle"}
        size="lg"
        aria-label={`Write text (${nameOf(size)})`}
        onClick={onSelect}
      >
        <IconTypography size={20} />
      </ActionIcon>
    </ChoiceFlap>
  );
}
