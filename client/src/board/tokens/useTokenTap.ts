import type { Stage } from "konva/lib/Stage";
import { useEffect, useEffectEvent, useState, type RefObject } from "react";
import { tokenCardOf, tokenIdAt, type TokenCard } from "./tokenNodes";

// Phones have no hover, so a finger or pen tapping the only selected token again shows its details
// instead; tapping it once more hides them. The first tap only selects, so moving a token shows
// nothing. Any other press, a menu or a change of the view closes the card, as it would no longer
// be beside its token.
export function useTokenTap(
  stageRef: RefObject<Stage | null>,
  isEnabled: boolean,
  onlySelectedToken: string | null,
): TokenCard | null {
  const [shown, setShown] = useState<TokenCard | null>(null);
  const isOnlySelected = useEffectEvent(
    (id: string) => id === onlySelectedToken,
  );

  useEffect(() => {
    const mounted = stageRef.current;
    if (!mounted) throw new Error("Stage is not mounted");
    const stage = mounted;
    if (!isEnabled) return;
    let open: string | null = null;
    // Konva sends no click after a drag, so only a tap gets that far.
    let tapped: string | null = null;

    function close() {
      open = null;
      setShown(null);
    }

    // Tokens see the press first and select themselves, but only for the next render, so the
    // selection asked here is still the one from before the press.
    stage.on("pointerdown.tokenTap", (event) => {
      const id = tokenIdAt(event.target);
      const { pointerType, isPrimary } = event.evt;
      const isTap =
        pointerType !== "mouse" &&
        isPrimary &&
        id !== null &&
        id !== open &&
        isOnlySelected(id);
      tapped = isTap ? id : null;
      close();
    });
    stage.on("pointerclick.tokenTap", (event) => {
      const id = tokenIdAt(event.target);
      if (id === null || id !== tapped) return;
      tapped = null;
      const card = tokenCardOf(stage, id);
      open = card?.id ?? null;
      setShown(card);
    });
    // A long press opens the token's menu and ends with a click.
    stage.on("contextmenu.tokenTap", () => {
      tapped = null;
      close();
    });
    stage.on(
      "wheel.tokenTap xChange.tokenTap yChange.tokenTap scaleXChange.tokenTap widthChange.tokenTap heightChange.tokenTap",
      close,
    );
    return () => {
      stage.off(".tokenTap");
      setShown(null);
    };
  }, [stageRef, isEnabled]);

  return shown;
}
