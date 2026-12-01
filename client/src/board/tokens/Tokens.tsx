import type { KonvaEventObject } from "konva/lib/Node";
import type { IRect, Vector2d } from "konva/lib/types";
import { Group } from "react-konva";
import { isTouchedBy } from "../../room/areaActions";
import type { Token } from "../../room/roomStore";
import { embeddedImage } from "../../room/tokens";
import { useRoom } from "../../room/RoomContext";
import { useTokens } from "../../room/useTokens";
import { useY } from "../../room/useY";
import { useFogGuard } from "../../fog/useFogGuard";
import { hidesMove } from "../../room/connection/measures";
import { TokenView } from "./TokenView";
import { useMantineTheme } from "@mantine/core";
import type { PlayerColor } from "../../room/playerColors";
import {
  areaHolder,
  type SelectedArea,
} from "../../room/connection/selections";

interface TokensProps {
  listening: boolean;
  selection: IRect | null;
  selectedIds: readonly string[];
  draggable: boolean;
  // Where other players are dragging tokens, shown lifted there like the own ones.
  carried: ReadonlyMap<string, Vector2d>;
  heldBy: ReadonlyMap<string, PlayerColor>;
  othersAreas: readonly SelectedArea[];
  onTokenPress: (id: string, event: KonvaEventObject<PointerEvent>) => void;
  onTokenClick: (id: string, event: KonvaEventObject<PointerEvent>) => void;
  onTokenContextMenu: (
    token: Token,
    event: KonvaEventObject<MouseEvent>,
  ) => void;
}

export function Tokens({
  listening,
  selection,
  selectedIds,
  draggable,
  carried,
  heldBy,
  othersAreas,
  onTokenPress,
  onTokenClick,
  onTokenContextMenu,
}: TokensProps) {
  const room = useRoom();
  const theme = useMantineTheme();
  const heldColor = (color: PlayerColor | undefined) =>
    color ? theme.colors[color][6] : null;
  const tokens = useTokens();
  const images = useY(room.imagesMap);
  // A move racing a remove can bring a token back without its image, and
  // only embedded images are shown so no one can inject third-party URLs.
  const { hidesSquare } = useFogGuard();
  const shown = tokens.flatMap((token) => {
    const imageDataUrl = embeddedImage(images[token.imageId]);
    if (!imageDataUrl) return [];
    const to = carried.get(token.id);
    const isLifted =
      to !== undefined &&
      !hidesMove(hidesSquare, { from: token, to, size: token.size });
    const placed = isLifted ? { ...token, ...to } : token;
    const isHighlighted =
      selectedIds.includes(token.id) ||
      (selection !== null &&
        isTouchedBy(selection, placed.x, placed.y, placed.size));
    const holder = heldBy.get(token.id) ?? areaHolder(othersAreas, placed);
    return [{ token: placed, imageDataUrl, isLifted, isHighlighted, holder }];
  });
  // Lifted tokens lie on top, as the own ones do while dragged.
  shown.sort((a, b) => Number(a.isLifted) - Number(b.isLifted));
  // Names of several selected tokens would cover each other and the map.
  const showsNames =
    shown.filter(({ isHighlighted }) => isHighlighted).length === 1;

  return (
    <Group listening={listening}>
      {shown.map(({ token, imageDataUrl, isLifted, isHighlighted, holder }) => (
        <TokenView
          key={token.id}
          token={token}
          imageDataUrl={imageDataUrl}
          isLifted={isLifted}
          heldBy={heldColor(holder)}
          draggable={draggable}
          isHighlighted={isHighlighted}
          showsName={isHighlighted && showsNames}
          onPress={(event) => onTokenPress(token.id, event)}
          onClick={(event) => onTokenClick(token.id, event)}
          onContextMenu={(event) => onTokenContextMenu(token, event)}
        />
      ))}
    </Group>
  );
}
