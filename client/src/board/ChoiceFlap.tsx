import { Popover } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconChevronDown } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { FLOATING_PADDING } from "../FloatingPanel";
import classes from "./ChoiceFlap.module.css";

// How far the flap reaches below the toolbar.
export const CHOICE_FLAP_HEIGHT = 12;

interface ChoiceFlapProps {
  children: ReactNode;
  label: string;
  choice: (close: () => void) => ReactNode;
}

// A toolbar button whose choice opens from its own flap below the toolbar, so the button only
// picks and the toolbar stays as wide as before.
export function ChoiceFlap({ children, label, choice }: ChoiceFlapProps) {
  const [isOpen, open] = useDisclosure();

  return (
    <div className={classes.holder}>
      {children}
      <Popover
        opened={isOpen}
        onDismiss={open.close}
        position="bottom"
        shadow="md"
      >
        <Popover.Target>
          <button
            type="button"
            className={`mantine-focus-auto ${classes.flap}`}
            // From the panel's padding on, over its border.
            style={{
              top: `calc(100% + ${FLOATING_PADDING}px)`,
              height: CHOICE_FLAP_HEIGHT + 1,
            }}
            aria-label={label}
            data-open={isOpen || undefined}
            onClick={open.toggle}
          >
            <IconChevronDown size={12} stroke={2.5} />
          </button>
        </Popover.Target>
        <Popover.Dropdown p={6}>{choice(open.close)}</Popover.Dropdown>
      </Popover>
    </div>
  );
}
