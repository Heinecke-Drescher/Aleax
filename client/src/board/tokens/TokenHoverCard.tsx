import { FloatingPanel } from "../../FloatingPanel";
import { DETAIL_WIDTH, TokenDetailContent } from "../../tokens/TokenDetail";
import { useShownToken } from "../../tokens/useShownToken";
import { hoverCardPlacement } from "./hoverCardPlacement";
import type { TokenCard } from "./tokenNodes";

interface TokenHoverCardProps {
  card: TokenCard;
  // The part of the stage that no panel covers.
  view: { width: number; height: number };
}

export function TokenHoverCard({ card, view }: TokenHoverCardProps) {
  const token = useShownToken(card.id);
  if (!token) return null;
  const { maxHeight, ...place } = hoverCardPlacement(
    card.rect,
    view,
    DETAIL_WIDTH,
  );
  return (
    <FloatingPanel
      pos="absolute"
      w={DETAIL_WIDTH}
      mah={maxHeight}
      p="sm"
      {...place}
      // It only shows; the pointer goes on to the map beneath it.
      style={{ overflow: "hidden", pointerEvents: "none" }}
    >
      <TokenDetailContent token={token} />
    </FloatingPanel>
  );
}
