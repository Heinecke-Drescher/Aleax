import {
  AppShell,
  Box,
  Button,
  Center,
  Group,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {
  useDisclosure,
  useElementSize,
  useHotkeys,
  useMergedRef,
} from "@mantine/hooks";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { ErrorBoundary } from "react-error-boundary";
import { Link, useParams } from "react-router";
import { isValidRoomId } from "../../../shared/roomId";
import { Board, type BoardHandle } from "../board/Board";
import { MapError } from "../board/MapError";
import { TOOLBAR_SPACE } from "../board/Toolbar";
import { fittedAxisShift } from "../board/useBoardView";
import { DiceBar } from "../dice/DiceBar";
import { DiceTray } from "../dice/DiceTray";
import { DiceProvider } from "../dice/DiceProvider";
import { ThrowDieContext } from "../dice/throwDie";
import type { ScreenSample } from "../useScreenDrag";
import type { DieSides } from "../room/dice";
import { useCriticalRolls } from "../dice/useCriticalRolls";
import { useDieSound } from "../dice/useDieSound";
import { RoomContext, SharedRoomContext } from "../room/RoomContext";
import { DM_KEY, validDm } from "../room/dm";
import { visibleSceneTabs } from "../room/scenes";
import { useY } from "../room/useY";
import { PlayerContext } from "../player/PlayerContext";
import { FLOATING_GAP } from "../FloatingPanel";
import { recordVisit } from "../recentRooms/useRecentRooms";
import { useLocalPlayer } from "../player/useLocalPlayer";
import { usePresenceBroadcast } from "../room/connection/usePresenceBroadcast";
import { useRoomConnection } from "../room/connection/useRoomConnection";
import { SceneTabs } from "../scenes/SceneTabs";
import { usePreparation } from "../scenes/usePreparation";
import { DropTokenContext } from "../tokens/dropToken";
import { FocusTokenContext } from "../tokens/focusToken";
import { HoldTokensContext, type HeldToken } from "../tokens/holdTokens";
import { SelectedTokensContext } from "../tokens/selectedTokens";
import { TokenMenuContext } from "../tokens/tokenMenu";
import { createHoverIntent } from "../hoverIntent";
import { DETAIL_WIDTH, TokenDetail } from "../tokens/TokenDetail";
import { TokenDetailContext } from "../tokens/tokenDetailControl";
import { TokenPanel } from "../tokens/TokenPanel";
import { undoStep } from "../undo/useUndo";
import { useMusicNotice } from "../music/useMusicNotice";
import { AleaxMenu } from "./AleaxMenu";
import { ConnectionWarning } from "./ConnectionWarning";
import { HideHeaderButton, ShowHeaderButton } from "./HeaderToggle";
import { useHeaderCollapsed } from "./useHeaderCollapsed";
import { LeaveGuard } from "./LeaveGuard";
import { useCreatorBecomesDm } from "./newRoom";
import { useCloseWatcher } from "../useCloseWatcher";
import { TAB_WIDTH, TokenDrawer } from "../tokens/TokenDrawer";
import { SHEET_WIDTH, TokenSheet } from "../tokens/TokenSheet";
import { TOKENS_TOGGLE_SPACE, TokensToggle } from "../tokens/TokensToggle";
import {
  PRIVATE_OUTLINE,
  useLowWindow,
  usePhoneLayout,
  useWideLayout,
} from "../theme";
import { PlaySoundContext, useSoundPlayer } from "../useSounds";
import {
  fitsBesideToolbar,
  PANEL_COLUMN_EDGE_GAP,
  PANEL_COLUMN_WIDTH,
  PANEL_GAP,
} from "./panelColumn";
import { NameHint } from "./NameHint";
import { PlayerNameModal } from "./PlayerNameModal";
import classes from "./RoomPage.module.css";

const HEADER_HEIGHT = 60;
const MENU_ROW_HEIGHT = 40;
// The cards and the room above them for their flaps (SceneTabs).
const SCENE_ROW_HEIGHT = 42;
// The blue line in RoomPage.module.css.
const HEADER_BORDER = 2;

export function RoomPage() {
  const { roomId } = useParams();
  if (!roomId) throw new Error("Room page without room id");
  if (!isValidRoomId(roomId)) return <RoomNotFound />;
  return <RoomView key={roomId} roomId={roomId} />;
}

function RoomNotFound() {
  return (
    <Center h="100dvh">
      <Stack align="center">
        <Title order={2}>Room not found</Title>
        <Text c="dimmed">Check the link you were given.</Text>
        <Button component={Link} to="/">
          Go to start page
        </Button>
      </Stack>
    </Center>
  );
}

function RoomView({ roomId }: { roomId: string }) {
  const { room, awareness, isSynced, connection, isFull } =
    useRoomConnection(roomId);
  const [isTokensOpen, { toggle: toggleTokens, close: closeTokens }] =
    useDisclosure();
  const { ref: sheetSizeRef, height: sheetHeight } = useElementSize();
  // The sheet on phones or the drawer on wide screens.
  const [tokenListArea, setTokenListArea] = useState<HTMLElement | null>(null);
  const sheetRef = useMergedRef(sheetSizeRef, setTokenListArea);
  const [isEditingName, { open: editName, close: stopEditingName }] =
    useDisclosure();
  const localPlayer = useLocalPlayer();
  const { id, name, color } = localPlayer;
  const player = useMemo(() => ({ id, name, color }), [id, name, color]);
  usePresenceBroadcast(awareness, player);
  useCreatorBecomesDm(room, isSynced, { playerId: id, name });
  const preparation = usePreparation(room, id);
  const mapRoom = preparation.preparation?.room ?? room;
  const criticals = useCriticalRolls(room, isSynced);
  const playSound = useSoundPlayer();
  useDieSound(room, isSynced, playSound);
  const board = useRef<BoardHandle>(null);
  const [selectedTokens, setSelectedTokens] = useState<readonly string[]>([]);
  // Without a board, e.g. while the map shows an error, there is nothing to find.
  const focusToken = useCallback(
    (tokenId: string) => board.current?.focusToken(tokenId),
    [],
  );
  const openTokenMenu = useCallback(
    (tokenId: string, event: MouseEvent) =>
      board.current?.openTokenMenu(tokenId, event),
    [],
  );
  const dropToken = useCallback(
    (tokenId: string, point: { x: number; y: number }) =>
      board.current?.dropToken(tokenId, point),
    [],
  );
  const boardModes = {
    onAlignMapImage: () => board.current?.alignMapImage(),
    onResizeCanvas: () => board.current?.resizeCanvas(),
  };
  // Without a board, e.g. while the map shows an error, there is no map to throw onto.
  const throwDie = useCallback(
    (sides: DieSides, samples: ScreenSample[]) =>
      board.current?.throwDie(sides, samples),
    [],
  );
  const isWide = useWideLayout();
  const isLow = useLowWindow();
  const isDm = validDm(useY(room.rolesMap)[DM_KEY])?.playerId === id;
  const sceneCount = visibleSceneTabs(useY(room.scenesMap)).length;
  // Only upright phones lack the width for more than one scene tab. Players only get the "Map"
  // button, which fits beside the menu.
  const hasSceneRow = !isWide && !isLow && isSynced && isDm && sceneCount > 1;
  const isSheetOpen = isTokensOpen && !isWide;
  const covered = {
    right: isWide ? PANEL_COLUMN_EDGE_GAP + PANEL_COLUMN_WIDTH + PANEL_GAP : 0,
    bottom: isSheetOpen ? TOKENS_TOGGLE_SPACE + sheetHeight : 0,
  };
  const { ref: viewSizeRef, width: viewWidth } = useElementSize();
  const { ref: toolbarSizeRef, width: toolbarWidth } = useElementSize();
  const isBesideToolbar = fitsBesideToolbar(
    viewWidth,
    toolbarWidth,
    fittedAxisShift(covered),
  );
  const header = useHeaderCollapsed();
  const [isMusicOpen, setMusicOpen] = useState(false);
  // The notice lives longer than this render, so the header may have collapsed since.
  useMusicNotice(room, isSynced, () => {
    header.show();
    setMusicOpen(true);
  });
  const [detailTokenId, setDetailTokenId] = useState<string | null>(null);
  const tokenDetail = useMemo(() => {
    const intent = createHoverIntent(
      (tokenId: string) => {
        setDetailTokenId(tokenId);
        return true;
      },
      () => setDetailTokenId(null),
    );
    return {
      toggle: (tokenId: string) =>
        setDetailTokenId((shown) => (shown === tokenId ? null : tokenId)),
      hover: intent.hover,
      // Also drops a detail the mouse is about to open.
      hide: intent.cancel,
      stopHover: intent.stop,
    };
  }, []);
  useEffect(() => tokenDetail.stopHover, [tokenDetail]);
  // An open detail would come back with its map.
  function changeMap(change: () => void) {
    tokenDetail.hide();
    change();
  }
  // On a phone, the back gesture steps back to the plain view of the live map, newest change
  // first, before it asks to leave the room.
  const isPhone = usePhoneLayout();
  const isDetailOpen = detailTokenId !== null;
  const isPreparing = preparation.preparation !== null;
  useCloseWatcher(isSheetOpen, closeTokens);
  useCloseWatcher(isPhone && isDetailOpen, tokenDetail.hide);
  useCloseWatcher(header.isCollapsed, header.show);
  useCloseWatcher(isPhone && isPreparing, () => changeMap(preparation.leave));
  const isPlainView =
    !isSheetOpen && !isDetailOpen && !header.isCollapsed && !isPreparing;
  // The detail, and on phones the token list, lie over the map, where the held tokens are to be
  // put down.
  const holdTokens = useCallback(
    (tokens: HeldToken[]) => {
      tokenDetail.hide();
      if (!isWide) closeTokens();
      board.current?.holdTokens(tokens);
    },
    [tokenDetail, isWide, closeTokens],
  );
  const tokenPanel = (
    <FocusTokenContext value={focusToken}>
      <TokenMenuContext value={openTokenMenu}>
        <SelectedTokensContext value={selectedTokens}>
          <DropTokenContext value={dropToken}>
            <TokenDetailContext value={tokenDetail}>
              <HoldTokensContext value={holdTokens}>
                <TokenPanel key={mapRoom.doc.guid} />
              </HoldTokensContext>
            </TokenDetailContext>
          </DropTokenContext>
        </SelectedTokensContext>
      </TokenMenuContext>
    </FocusTokenContext>
  );

  // Only rooms that really loaded are worth finding again.
  useEffect(() => {
    if (isSynced) recordVisit(roomId);
  }, [isSynced, roomId]);

  useHotkeys([
    ["mod+Z", () => undoStep(mapRoom.undo)],
    ["mod+Y", () => undoStep(mapRoom.redo)],
    ["mod+shift+Z", () => undoStep(mapRoom.redo)],
  ]);

  if (isFull) return <RoomFull />;

  // Before the sync, an export would hold an empty map and an import would mix with the loaded one.
  const sceneTabs = isSynced && (
    <SceneTabs
      preparedId={preparation.preparation?.sceneId ?? null}
      onPrepare={(sceneId) => changeMap(() => preparation.prepare(sceneId))}
      onLeavePreparation={() => changeMap(preparation.leave)}
      onShowToPlayers={() => changeMap(preparation.showToPlayers)}
      boardModes={boardModes}
    />
  );

  return (
    <SharedRoomContext value={room}>
      <RoomContext value={mapRoom}>
        <PlayerContext value={player}>
          <DiceProvider>
            <ThrowDieContext value={throwDie}>
              <PlaySoundContext value={playSound}>
                <LeaveGuard
                  isActive={isPhone && isPlainView}
                  isDisconnected={connection === "disconnected"}
                />
                <AppShell
                  header={{
                    height: hasSceneRow
                      ? MENU_ROW_HEIGHT + SCENE_ROW_HEIGHT + HEADER_BORDER
                      : HEADER_HEIGHT,
                    collapsed: header.isCollapsed,
                  }}
                >
                  <AppShell.Header className={classes.header}>
                    <Stack h="100%" gap={0}>
                      <Group flex={1} px="md" gap="sm" wrap="nowrap">
                        <AleaxMenu
                          connection={connection}
                          awareness={awareness}
                          isSynced={isSynced}
                          isMusicOpen={isMusicOpen}
                          onMusicOpenChange={setMusicOpen}
                          onEditName={editName}
                        />
                        {!hasSceneRow && sceneTabs}
                        {connection === "disconnected" && <ConnectionWarning />}
                        {header.canCollapse && (
                          <HideHeaderButton onHide={header.hide} />
                        )}
                      </Group>
                      {hasSceneRow && (
                        <Group h={SCENE_ROW_HEIGHT} px="md" wrap="nowrap">
                          {sceneTabs}
                        </Group>
                      )}
                    </Stack>
                  </AppShell.Header>
                  <AppShell.Main className={classes.playArea}>
                    <Stack
                      gap={0}
                      // The offset, unlike the header's height, drops to 0 while the header is hidden.
                      h="calc(100dvh - var(--app-shell-header-offset, 0px))"
                    >
                      <Box ref={viewSizeRef} flex={1} mih={0} pos="relative">
                        <ErrorBoundary
                          FallbackComponent={MapError}
                          // The broken map takes the toolbar and its button for the header with it.
                          onError={header.show}
                        >
                          <Board
                            key={mapRoom.doc.guid}
                            ref={board}
                            toolbarRef={toolbarSizeRef}
                            toolbarEnd={
                              header.isCollapsed && (
                                <ShowHeaderButton
                                  isDisconnected={connection === "disconnected"}
                                  isFlashing={header.isJustHidden}
                                  onShow={header.show}
                                />
                              )
                            }
                            hint={
                              localPlayer.isNameAssigned && (
                                <NameHint
                                  name={name}
                                  onChange={editName}
                                  onClose={localPlayer.keepAssignedName}
                                />
                              )
                            }
                            onSelectedTokensChange={setSelectedTokens}
                            covered={covered}
                            // Cursors and pings on a prepared map would point at nothing the others see.
                            awareness={
                              preparation.preparation ? null : awareness
                            }
                            isSynced={isSynced}
                            critical={criticals.critical}
                            onCriticalDone={criticals.clear}
                          />
                        </ErrorBoundary>
                        {preparation.preparation && (
                          // Drawn after the map and before the panels, so it marks only the map's edge.
                          <Box
                            pos="absolute"
                            inset={0}
                            style={{
                              outline: PRIVATE_OUTLINE,
                              outlineOffset: -2,
                              pointerEvents: "none",
                            }}
                          />
                        )}
                        {!isWide && (
                          <TokenSheet isOpen={isSheetOpen} ref={sheetRef}>
                            {tokenPanel}
                          </TokenSheet>
                        )}
                        {isSheetOpen && detailTokenId && (
                          <TokenDetail
                            tokenId={detailTokenId}
                            listArea={tokenListArea}
                            onClose={tokenDetail.hide}
                            left={FLOATING_GAP}
                            right={`calc(${SHEET_WIDTH} + ${2 * FLOATING_GAP}px)`}
                            bottom={TOKENS_TOGGLE_SPACE}
                            mah="50%"
                          />
                        )}
                        {!isWide && (
                          <TokensToggle
                            isOpen={isTokensOpen}
                            onToggle={() => {
                              tokenDetail.hide();
                              toggleTokens();
                            }}
                          />
                        )}
                        {isWide && (
                          // Beside or below the toolbar, so no panel covers another.
                          <Stack
                            pos="absolute"
                            top={
                              isBesideToolbar
                                ? PANEL_COLUMN_EDGE_GAP
                                : TOOLBAR_SPACE
                            }
                            bottom={PANEL_COLUMN_EDGE_GAP}
                            right={PANEL_COLUMN_EDGE_GAP}
                            w={PANEL_COLUMN_WIDTH}
                            gap={PANEL_GAP}
                            style={{ pointerEvents: "none", zIndex: 10 }}
                          >
                            <TokenDrawer
                              onClose={tokenDetail.hide}
                              ref={setTokenListArea}
                            >
                              {tokenPanel}
                            </TokenDrawer>
                            {detailTokenId && (
                              // Left of the drawer's tab, which it must not cover.
                              <TokenDetail
                                tokenId={detailTokenId}
                                listArea={tokenListArea}
                                onClose={tokenDetail.hide}
                                top={0}
                                right={`calc(100% + ${TAB_WIDTH + PANEL_GAP}px)`}
                                w={DETAIL_WIDTH}
                                mah="100%"
                              />
                            )}
                            <DiceTray
                              mt="auto"
                              style={{ pointerEvents: "auto", flexShrink: 0 }}
                            />
                          </Stack>
                        )}
                      </Box>
                      {!isWide && <DiceBar />}
                    </Stack>
                  </AppShell.Main>
                </AppShell>
              </PlaySoundContext>
            </ThrowDieContext>
          </DiceProvider>
          <PlayerNameModal
            opened={isEditingName}
            currentName={name}
            currentColor={localPlayer.pickedColor}
            onSave={(newName, newColor) => {
              localPlayer.setName(newName);
              localPlayer.setColor(newColor);
              stopEditingName();
            }}
            onCancel={stopEditingName}
          />
        </PlayerContext>
      </RoomContext>
    </SharedRoomContext>
  );
}

function RoomFull() {
  return (
    <Center h="100dvh">
      <Stack align="center">
        <Title order={2}>This room cannot be saved</Title>
        <Text c="dimmed" ta="center">
          The room or the server storage is full. Changes since the last save
          are lost.
        </Text>
        <Button onClick={() => location.reload()}>
          Reload the last saved state
        </Button>
      </Stack>
    </Center>
  );
}
