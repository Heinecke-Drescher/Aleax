import { Box, useComputedColorScheme, useMantineTheme } from "@mantine/core";
import { useElementSize, useHotkeys, useThrottledValue } from "@mantine/hooks";
import Konva from "konva";
import type { Group as GroupNode } from "konva/lib/Group";
import type { Stage as StageNode } from "konva/lib/Stage";
import type { KonvaEventObject } from "konva/lib/Node";
import type { IRect, Vector2d } from "konva/lib/types";
import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Layer, Stage } from "react-konva";
import type { Critical } from "../dice/criticalRoll";
import type { ScreenSample } from "../useScreenDrag";
import type { DieSides } from "../room/dice";
import { useMapImage } from "../room/useMapImage";
import { useBackgroundFile } from "../background/useBackgroundFile";
import { useMapImageFile } from "../mapImage/useMapImageFile";
import { useCanChangeMap } from "../player/useCanChangeMap";
import { usePlayer } from "../player/PlayerContext";
import type { Awareness } from "../room/connection/connectRoom";
import { useIsPreparing, useRoom } from "../room/RoomContext";
import { oneItem } from "../room/areaActions";
import { CELL_SIZE, squareCenter } from "../room/grid";
import { validToken } from "../room/tokens";
import type { HeldToken } from "../tokens/holdTokens";
import { useBackgroundImage } from "../room/useBackgroundImage";
import { cursorArrowCss } from "./cursorArrow";
import { Cursors } from "./Cursors";
import { Pings } from "./Pings";
import { BackgroundImage } from "./map/BackgroundImage";
import { Cells } from "./map/Cells";
import { FogOfWar } from "./map/FogOfWar";
import { GridLines } from "./map/GridLines";
import { MapFill } from "./map/MapFill";
import { MapImage } from "./map/MapImage";
import { MapImageAligner } from "./map/MapImageAligner";
import { MapResizer } from "./map/MapResizer";
import { mapSurroundColor } from "./map/mapColors";
import { CriticalScenes } from "./critical/CriticalScenes";
import { paintColorValue, type PaintColor } from "./paintColors";
import {
  cellOffset,
  centeredOn,
  clipBounds,
  itemsSelection,
  onlyItem,
  reshapableStrokeId,
} from "./selection/selection";
import { TAP_SCREEN_DISTANCE } from "../tap";
import { SelectionFrame } from "./selection/SelectionFrame";
import { ShapeResizer } from "./selection/ShapeResizer";
import { useBoardMenu } from "./selection/useBoardMenu";
import { useClipboard } from "./selection/useClipboard";
import { useItemDrag } from "./selection/useItemDrag";
import { useSelection } from "./selection/useSelection";
import { Strokes } from "./Strokes";
import { ThrownDice } from "./dice/ThrownDice";
import { TokenHoverCard } from "./tokens/TokenHoverCard";
import { useTokenHover } from "./tokens/useTokenHover";
import { useTokenTap } from "./tokens/useTokenTap";
import { heldTokensClip } from "./tokens/heldTokens";
import { HeldTokensHint } from "./tokens/HeldTokensHint";
import { MapImageAlignHint } from "./map/MapImageAlignHint";
import { MapResizeHint } from "./map/MapResizeHint";
import { ToolbarHint } from "./ToolbarHint";
import { HeldTokensPreview } from "./tokens/HeldTokensPreview";
import { isOnToken } from "./tokens/tokenNodes";
import { Tokens } from "./tokens/Tokens";
import { useTokenMenu } from "./tokens/useTokenMenu";
import { Toolbar } from "./Toolbar";
import { RulerLabels, RulerLines } from "./tools/DistanceMeasure";
import { useRulers } from "./useRulers";
import { FogFrame } from "./tools/FogFrame";
import { usePlaceTool } from "./tools/place";
import { ShapePreview } from "./tools/ShapePreview";
import { SketchLabels } from "./tools/SketchLabels";
import { toSketch, type SharedSketch } from "../room/connection/sketches";
import { TextEditor } from "./texts/TextEditor";
import { TEXT_FONT_SIZES, type TextFontSize } from "../room/texts";
import { textIdAt } from "./texts/textNodes";
import { Texts } from "./texts/Texts";
import { isFogTool, type Tool } from "./tools/tool";
import { useBoardTools } from "./tools/useBoardTools";
import { pointerOnMap } from "./pointer";
import { useBoardInput } from "./useBoardInput";
import {
  fittedAxisShift,
  useBoardView,
  type CoveredEdges,
} from "./useBoardView";
import { CURSOR_INTERVAL_MS, useCursorBroadcast } from "./useCursorBroadcast";
import { OthersAreas } from "./selection/OthersAreas";
import {
  tokenHolders,
  toSelectedArea,
  toSelectedTokens,
  type SharedSelection,
} from "../room/connection/selections";
import { useAwarenessFields } from "../room/connection/useAwarenessFields";
import {
  isShifted,
  NO_SHIFT,
  shiftedArea,
  type AreaMove,
  type Shift,
} from "../room/areaMoves";
import { useFogGuard } from "../fog/useFogGuard";
import { useAwareness } from "../room/connection/useAwareness";
import { carriedPlaces, toDrag } from "../room/connection/drags";
import { useFitOnNewMap } from "./useFitOnNewMap";
import { usePingBroadcast } from "./usePingBroadcast";
import { useBoardDrops } from "./useBoardDrops";
import { useDieDrop } from "./useDieDrop";
import { ViewControls } from "./ViewControls";

// Each layer is a canvas over the whole view, so a phone at 3x paints nine times the pixels of 1x;
// above 2x the extra sharpness is hard to see. Konva reads this when it creates a canvas.
const MAX_PIXEL_RATIO = 2;
Konva.pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);

export interface BoardHandle {
  focusToken: (id: string) => void;
  openTokenMenu: (id: string, event: ReactMouseEvent) => void;
  alignMapImage: () => void;
  resizeCanvas: () => void;
  throwDie: (sides: DieSides, samples: ScreenSample[]) => void;
  holdTokens: (tokens: HeldToken[]) => void;
  dropToken: (id: string, point: Vector2d) => void;
}

interface FrameShift extends Shift {
  from: IRect;
}

interface BoardProps {
  awareness: Awareness | null;
  isSynced: boolean;
  critical: Critical | null;
  onCriticalDone: (id: string) => void;
  onSelectedTokensChange: (ids: readonly string[]) => void;
  covered: CoveredEdges;
  ref: Ref<BoardHandle>;
  toolbarRef: Ref<HTMLDivElement>;
  toolbarEnd: ReactNode;
  hint: ReactNode;
}

export function Board({
  awareness,
  isSynced,
  critical,
  onCriticalDone,
  onSelectedTokensChange,
  covered,
  ref,
  toolbarRef,
  toolbarEnd,
  hint,
}: BoardProps) {
  const room = useRoom();
  const isPreparing = useIsPreparing();
  const player = usePlayer();
  const { ref: sizeRef, width, height } = useElementSize();
  const theme = useMantineTheme();
  const colorScheme = useComputedColorScheme("light");
  const [chosenTool, setTool] = useState<Tool>("select");
  const mapImagePlace = useMapImage()?.place;
  const canAlignMapImage = useCanChangeMap() && mapImagePlace !== undefined;
  // Losing the DM role or the map image while its tool is active falls back to selecting.
  const isToolAllowed =
    (player.isDm || !isFogTool(chosenTool)) &&
    (canAlignMapImage || chosenTool !== "alignImage");
  const tool = isToolAllowed ? chosenTool : "select";
  const [color, setColor] = useState<PaintColor>("red");
  const [textSize, setTextSize] = useState<TextFontSize>(TEXT_FONT_SIZES.M);
  const [landings] = useState(() => new Map<string, Vector2d>());
  const selection = useSelection(room);
  const colorValue = paintColorValue(theme, color);
  const [held, setHeld] = useState<HeldToken[] | null>(null);
  const heldClip = useMemo(() => held && heldTokensClip(held), [held]);
  const heldPreview = useRef<GroupNode>(null);
  const placeTool = usePlaceTool(placeHeldTokens, aimHeldTokens);
  const tools = useBoardTools(
    tool,
    selection,
    room,
    colorValue,
    textSize,
    selectPlacedShape,
  );
  // Held tokens take over from the chosen tool until they are put down.
  const activeTool = heldClip ? placeTool : tools.activeTool;
  const { draftPoints, lineDraft, measurement, shapeDraft, fogFrame, texts } =
    tools;
  const { area, items } = selection;
  const [frameShift, setFrameShift] = useState<FrameShift | null>(null);
  // A shift belongs to the area it was dragged from, so a new selection starts unshifted.
  const ownShift: Shift =
    area && frameShift?.from === area ? frameShift : NO_SHIFT;
  function shiftFrame(dx: number, dy: number) {
    if (!area) throw new Error("Shifted a selection that does not exist");
    setFrameShift((shift) =>
      shift?.from === area && shift.dx === dx && shift.dy === dy
        ? shift
        : { from: area, dx, dy },
    );
  }
  const reshapableId = reshapableStrokeId(items);
  const itemDrag = useItemDrag(room, items);
  const stageRef = useRef<StageNode>(null);
  const {
    zoomAtPointer,
    pinch,
    endPinch,
    panWhereAllowed,
    viewCenter,
    fitMap,
    centerOn,
    zoomIn,
    zoomOut,
  } = useBoardView(room, stageRef, covered);
  const axisShift = fittedAxisShift(covered);
  const cursor = useCursorBroadcast(awareness);
  const ownMeasurement = measurement ?? itemDrag.measurement;
  const rulers = useRulers(awareness, ownMeasurement);
  const { dx: ownDx, dy: ownDy } = ownShift;
  const ownSelection = useMemo((): SharedSelection | null => {
    if (area) return { area, shift: { dx: ownDx, dy: ownDy } };
    return items.tokens.length > 0 ? { tokens: items.tokens } : null;
  }, [area, ownDx, ownDy, items.tokens]);
  // An area being drawn changes with every pointer move. Anything else goes at once, so a moved
  // area's content and its new place reach the others together.
  const throttledSelection = useThrottledValue(
    ownSelection,
    CURSOR_INTERVAL_MS,
  );
  const sentSelection = selection.isDrawingArea
    ? throttledSelection
    : ownSelection;
  const ownSketch = useMemo((): SharedSketch | null => {
    const drawn = { color: colorValue, overFog: !player.isDm };
    if (shapeDraft) return { ...drawn, shape: shapeDraft };
    return lineDraft ? { ...drawn, line: lineDraft } : null;
  }, [colorValue, player.isDm, shapeDraft, lineDraft]);
  // A shape's end follows the pointer freely.
  const sentSketch = useThrottledValue(ownSketch, CURSOR_INTERVAL_MS);
  const shared = useMemo(
    () => ({
      measure: ownMeasurement,
      drag: itemDrag.tokenDrag,
      selection: sentSelection,
      sketch: sentSketch,
    }),
    [ownMeasurement, itemDrag.tokenDrag, sentSelection, sentSketch],
  );
  const sketches = useAwareness(awareness, toSketch);
  useAwarenessFields(awareness, shared);
  const othersDrags = useAwareness(awareness, toDrag);
  const carried = useMemo(() => carriedPlaces(othersDrags), [othersDrags]);
  const othersSelectedTokens = useAwareness(awareness, toSelectedTokens);
  const heldBy = useMemo(
    () => tokenHolders(othersSelectedTokens),
    [othersSelectedTokens],
  );
  const othersAreas = useAwareness(awareness, toSelectedArea);
  const fogGuard = useFogGuard();
  // Players only see an area's content travel where the fog hides neither its start nor its goal.
  const moves: AreaMove[] = [
    ...(area && isShifted(ownShift)
      ? [{ area, dx: ownShift.dx, dy: ownShift.dy }]
      : []),
    ...othersAreas.flatMap(({ area: from, shift }) => {
      const move = { area: from, ...shift };
      const isShown =
        isShifted(shift) &&
        !fogGuard.hidesRect(from) &&
        !fogGuard.hidesRect(shiftedArea(move));
      return isShown ? [move] : [];
    }),
  ];
  const isSelecting = activeTool.selectsItems;
  const hoveredToken = useTokenHover(stageRef, isSelecting);
  const onlySelectedToken = onlyItem(items, "tokens");
  const tappedToken = useTokenTap(stageRef, isSelecting, onlySelectedToken);
  // Selecting from the list or Esc may change the selection without a press on the map.
  const tokenCard =
    hoveredToken ??
    (tappedToken?.id === onlySelectedToken ? tappedToken : null);
  const input = useBoardInput({
    activeTool,
    isSelecting,
    selection,
    cursor,
    pinch,
    endPinch,
  });
  function startItemDrag(event: KonvaEventObject<DragEvent>) {
    const isStroke = room.strokesMap.has(event.target.id());
    if (input.pansInsteadOfDragging(event, isStroke)) return;
    itemDrag.start(event);
  }
  function moveItemDrag(event: KonvaEventObject<DragEvent>) {
    itemDrag.move(event);
    input.followDrag(event);
  }
  const clipboard = useClipboard({
    room,
    selection,
    pointer: input.lastPointer,
    onPaste: () => changeTool("select"),
  });
  const tokenMenu = useTokenMenu(room, selection, clipboard);
  const mapImageFile = useMapImageFile(() => changeTool("alignImage"));
  const backgroundFile = useBackgroundFile();
  const boardMenu = useBoardMenu(selection, clipboard, {
    mapImage: mapImageFile,
    background: backgroundFile,
  });
  const sendPing = usePingBroadcast(awareness);
  const drops = useBoardDrops(stageRef, selectToken);
  const dieDrop = useDieDrop({ stageRef });
  const backgroundImage = useBackgroundImage();
  useFitOnNewMap(fitMap, width > 0 && height > 0, isSynced);

  // Reported only when the ids change, as the page around the board renders again with them.
  const selectedTokensKey = items.tokens.join(" ");
  const reportSelectedTokens = useEffectEvent(() =>
    onSelectedTokensChange(items.tokens),
  );
  useEffect(() => reportSelectedTokens(), [selectedTokensKey]);

  // Keeps the browser's own copy and paste working, e.g. for text in the dice history.
  const keepDefault = { preventDefault: false };
  useHotkeys([
    [
      "Escape",
      () => {
        input.dropTool();
        selection.clear();
        setHeld(null);
        if (tool === "alignImage" || tool === "resize") setTool("select");
      },
    ],
    ["mod+C", clipboard.copy, keepDefault],
    ["mod+X", clipboard.cut, keepDefault],
    ["mod+V", clipboard.paste, keepDefault],
    ["Delete", clipboard.remove, keepDefault],
    // The physical key, since Shift+1 types another character on many layouts.
    ["shift+Digit1", fitMap, { usePhysicalKeys: true }],
  ]);

  const textProps = {
    listening: activeTool.listensToDrawings || tool === "text",
    editingId: texts.textDraft?.id ?? null,
    selection: area,
    moves,
    selectedIds: items.texts,
    draggable: isSelecting && input.canDragItems,
    onTextPress: input.pressItem("texts"),
    onTextClick: input.clickItem("texts"),
  };

  const draft = draftPoints && { color: colorValue, points: draftPoints };
  const strokeProps = {
    selection: area,
    moves,
    selectedIds: items.strokes,
    listening: activeTool.listensToDrawings,
    draggable: isSelecting && input.canDragItems,
    onStrokePress: input.pressItem("strokes"),
    onStrokeClick: input.clickItem("strokes"),
  };

  function changeTool(nextTool: Tool) {
    input.endTool();
    setTool(nextTool);
    selection.clear();
    setHeld(null);
  }

  // Tokens that arrive while others are held join them, e.g. images uploaded together.
  function holdTokens(tokens: HeldToken[]) {
    input.endTool();
    setTool("select");
    selection.clear();
    setHeld((current) => [...(current ?? []), ...tokens]);
  }

  // Putting them down switches to the select tool, which empties the hand. Where the fog keeps a
  // player from putting them down, they stay held.
  function placeHeldTokens(point: Vector2d) {
    if (heldClip) clipboard.placeAt(heldClip, point);
  }

  function aimHeldTokens(point: Vector2d) {
    const preview = heldPreview.current;
    if (!heldClip || !preview) return;
    const bounds = clipBounds(heldClip);
    const { dx, dy } = cellOffset(
      bounds,
      centeredOn(bounds, point),
      room.mapBounds(),
    );
    preview.position({ x: dx * CELL_SIZE, y: dy * CELL_SIZE });
    preview.visible(true);
  }

  function selectPlacedShape(id: string) {
    changeTool("select");
    selection.set(itemsSelection(oneItem("strokes", id)));
  }

  function selectToken(id: string) {
    changeTool("select");
    selection.set(itemsSelection(oneItem("tokens", id)));
  }

  function focusToken(id: string) {
    const token = validToken(id, room.tokensMap.get(id));
    if (!token) return;
    selectToken(id);
    centerOn(squareCenter(token.x, token.y, token.size));
  }

  function openTokenMenu(id: string, event: ReactMouseEvent) {
    const token = validToken(id, room.tokensMap.get(id));
    if (!token) return;
    changeTool("select");
    tokenMenu.openAt(token, event);
  }

  useImperativeHandle(ref, () => ({
    focusToken,
    openTokenMenu,
    alignMapImage: () => changeTool("alignImage"),
    resizeCanvas: () => changeTool("resize"),
    throwDie: dieDrop.rollFromScreen,
    holdTokens,
    dropToken: drops.copyTokenFromScreen,
  }));

  return (
    <Box
      ref={sizeRef}
      pos="relative"
      h="100%"
      style={{
        cursor: cursorArrowCss(theme.colors[player.color][6]),
        // Otherwise the browser pans or zooms the page where no shape listens.
        touchAction: "none",
        backgroundColor: mapSurroundColor(theme, colorScheme),
        isolation: "isolate",
      }}
      onMouseDown={(event) => {
        // Keeps the focus in a new text field: the browser moves it on mousedown, also after a
        // cancelled pointerdown and after a tap. Clicks into the field itself are left alone.
        const isOnMap = event.target instanceof HTMLCanvasElement;
        if (tool === "text" && isOnMap) event.preventDefault();
      }}
      onDragOver={drops.onDragOver}
      onDrop={drops.onDrop}
    >
      {backgroundImage && <BackgroundImage url={backgroundImage} />}
      <Stage
        width={width}
        height={height}
        ref={stageRef}
        draggable
        dragDistance={TAP_SCREEN_DISTANCE}
        onDragStart={(event) =>
          panWhereAllowed(
            event,
            (isSelecting || heldClip !== null) && input.canDragItems,
          )
        }
        onWheel={(event) => {
          zoomAtPointer(event);
          // The map moved under a still pointer, so tools and cursors follow as if it had moved.
          input.followPointer(event);
        }}
        {...input.stageHandlers}
        onPointerDblClick={(event) => {
          if (tool !== "select" || input.isLockedFinger(event)) return;
          const textId = textIdAt(event.target);
          if (textId) {
            texts.editText(textId);
            return;
          }
          // Double clicks on tokens are kept free for something else.
          if (isOnToken(event.target)) return;
          sendPing(pointerOnMap(event));
        }}
        onContextMenu={(event) => {
          if (input.acceptsMenu(event)) {
            boardMenu.open(event, pointerOnMap(event));
          }
        }}
      >
        <Layer listening={false}>
          <MapFill />
          <MapImage showsOutside={tool === "alignImage"} />
          <Cells selection={area} moves={moves} />
          <GridLines />
        </Layer>
        <Layer
          onDragStart={startItemDrag}
          onDragMove={moveItemDrag}
          onDragEnd={itemDrag.end}
        >
          <Strokes
            overFog={false}
            draft={player.isDm ? draft : null}
            sketches={sketches}
            {...strokeProps}
          />
          <Texts overFog={false} {...textProps} />
          <OthersAreas areas={othersAreas} />
          <RulerLines rulers={rulers} />
          <Tokens
            listening={isSelecting}
            selection={area}
            selectedIds={items.tokens}
            draggable={input.canDragItems}
            carried={carried}
            heldBy={heldBy}
            othersAreas={othersAreas}
            moves={moves}
            onTokenPress={input.pressItem("tokens")}
            onTokenClick={input.clickItem("tokens")}
            onTokenContextMenu={(token, event) => {
              if (input.acceptsMenu(event)) tokenMenu.open(token, event);
            }}
          />
        </Layer>
        {/* Its own layer, so the fog is not redrawn with every cursor move. Players' strokes stay visible on top. */}
        <Layer
          onDragStart={startItemDrag}
          onDragMove={moveItemDrag}
          onDragEnd={itemDrag.end}
        >
          <FogOfWar />
          <Strokes
            overFog
            draft={player.isDm ? null : draft}
            sketches={sketches}
            {...strokeProps}
          />
          <Texts overFog {...textProps} />
        </Layer>
        <Layer>
          <FogFrame frame={fogFrame} />
          {tool === "resize" && <MapResizer />}
          {tool === "alignImage" && <MapImageAligner />}
          {isSelecting && reshapableId && (
            <ShapeResizer
              strokeId={reshapableId}
              draggable={input.canDragItems}
            />
          )}
          <SelectionFrame
            area={area}
            draggable={input.canDragItems}
            onMove={selection.moveArea}
            onShift={shiftFrame}
            onDragPointer={input.followDrag}
          />
          {isSynced && !isPreparing && (
            <ThrownDice viewCenter={viewCenter} landings={landings} />
          )}
          <CriticalScenes
            critical={critical}
            landings={landings}
            onDone={onCriticalDone}
          />
          <ShapePreview draft={shapeDraft} color={colorValue} />
          <SketchLabels sketches={sketches} />
          {texts.textDraft && (
            <TextEditor
              draft={texts.textDraft}
              onWrite={texts.writeText}
              onFinish={texts.finishText}
              onCancel={texts.cancelText}
            />
          )}
          <RulerLabels rulers={rulers} />
          {heldClip && <HeldTokensPreview clip={heldClip} ref={heldPreview} />}
          <Pings awareness={awareness} />
          <Cursors awareness={awareness} />
        </Layer>
      </Stage>
      <ViewControls onZoomIn={zoomIn} onZoomOut={zoomOut} onFitMap={fitMap} />
      {tokenCard && (
        <TokenHoverCard
          card={tokenCard}
          view={{
            width: width - covered.right,
            height: height - covered.bottom,
          }}
        />
      )}
      {/* Held tokens need their hint to be let go, so it goes first. */}
      {held ? (
        <HeldTokensHint
          count={held.length}
          onCancel={() => setHeld(null)}
          axisShift={axisShift}
        />
      ) : tool === "alignImage" && mapImagePlace ? (
        <MapImageAlignHint
          place={mapImagePlace}
          onDone={() => changeTool("select")}
          axisShift={axisShift}
        />
      ) : tool === "resize" ? (
        <MapResizeHint
          onDone={() => changeTool("select")}
          axisShift={axisShift}
        />
      ) : (
        hint && <ToolbarHint axisShift={axisShift}>{hint}</ToolbarHint>
      )}
      <Toolbar
        ref={toolbarRef}
        axisShift={axisShift}
        end={toolbarEnd}
        activeTool={tool}
        onToolChange={changeTool}
        activeColor={color}
        onColorChange={setColor}
        textSize={textSize}
        onTextSizeChange={setTextSize}
      />
    </Box>
  );
}
