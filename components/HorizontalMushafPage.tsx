import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  type LayoutChangeEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAudioPlayer } from 'expo-audio';
import { useAtomValue, useSetAtom } from 'jotai/react';
import { type WordClickedData } from 'open-quran-view/core';
import { getAyahWordPosition, OpenQuranViewRN } from 'open-quran-view/view/rn';
import {
  GestureDetector,
  useExclusiveGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import {
  type PaletteMode,
  PAN_GESTURE_CONFIG,
  resolveMushafSurface,
} from '@/constants';
import {
  useAppColorScheme,
  useAppPalette,
  useAudioHighlightedWords,
  useCurrentPage,
  useFoldablePosture,
  usePageTapHandler,
  usePanGestureHandler,
  useQuranMetadata,
  useResponsiveLayout,
  useWebWordLongPress,
} from '@/hooks';
import {
  ahkamPanelVisible,
  audioActiveAyah,
  audioActiveWord,
  audioAyahHighlightEnabled,
  audioPlayerVisible,
  bookViewMode,
  bottomMenuState,
  flipSound,
  mushafAhkamEnabled,
  mushafContrast,
  mushafFontVariantByLayout,
  mushafNumberingSystem,
  mushafOrnamentStyle,
  mushafRiwaya,
  mushafSurahNameFont,
  pageFitMode,
  panGestureSensitivity,
  readerDisplayMode,
  topMenuState,
} from '@/jotai/atoms';
import { getAhkamAvailability } from '@/utils/ahkamCapability';
import { getPageAyahs, resolveEffectiveBookView } from '@/utils/bookView';
import { sanitizeReaderDisplayMode } from '@/utils/displayMode';
import { layoutDirectionStyle } from '@/utils/layoutDirection';
import { getMushafHighlightColors } from '@/utils/mushafHighlight';
import {
  getPageSizingProps,
  prefetchAdjacentPages,
  resolveMushafLayout,
} from '@/utils/mushafLayout';
import {
  getSharedFitScale,
  MUSHAF_PAGE_RATIO,
  shouldFillMushafHeight,
  shouldScrollMushafVertically,
} from '@/utils/mushafScale';
import { markWordLongPress } from '@/utils/readerGestures';
import {
  buildSpreadSlots,
  getSpreadPages,
  stepSpreadPage,
} from '@/utils/spreadLayout';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';

import { MushafTextScaler } from './MushafTextScaler';
import { SplitTafseerPane } from './SplitTafseerPane';
import { TafseerPopup } from './TafseerPopup';

const audioSource = require('@/assets/sounds/page-flip-sound.mp3');

interface Props {
  handleSetPage: (page: number) => void;
  topOffset: number;
  onEndOfMushafForward?: () => void;
}

interface SharedFitScaleProps {
  fitScaleOverride?: number;
  onFitScale: (scale: number) => void;
}

/**
 * Gives all mounted spread pages one shared fit scale so their 15-line text
 * blocks have equal height. Each OpenQuranViewRN reports its own measured
 * fitScale; once every page in the current window reports, all pages use the
 * smallest scale seen for this layout/font so text height never jumps back up
 * while swiping between spreads.
 */
function SharedFitScaleGroup({
  requiredPages,
  resetKey,
  children,
}: {
  requiredPages: readonly number[];
  resetKey: string;
  children: (
    getScaleProps: (page: number) => SharedFitScaleProps,
  ) => React.ReactNode;
}) {
  const [state, setState] = useState<{
    key: string;
    scales: Record<number, number>;
  }>({ key: resetKey, scales: {} });
  const callbacksRef = useRef(new Map<number, (scale: number) => void>());
  const resetKeyRef = useRef(resetKey);
  resetKeyRef.current = resetKey;

  const getScaleProps = (page: number): SharedFitScaleProps => {
    let onFitScale = callbacksRef.current.get(page);
    if (!onFitScale) {
      onFitScale = (scale: number) => {
        setState((previous) => {
          const key = resetKeyRef.current;
          const scales = previous.key === key ? previous.scales : {};
          if (previous.key === key && scales[page] === scale) {
            return previous;
          }
          return { key, scales: { ...scales, [page]: scale } };
        });
      };
      callbacksRef.current.set(page, onFitScale);
    }
    const scales = state.key === resetKey ? state.scales : {};
    const sharedScale = getSharedFitScale(requiredPages, scales);
    return {
      ...(sharedScale !== undefined ? { fitScaleOverride: sharedScale } : {}),
      onFitScale,
    };
  };

  return <>{children(getScaleProps)}</>;
}

/**
 * Wide panes render the printed-ratio page at full pane width; its height
 * overflows the pane, so the page scrolls vertically inside the pane while
 * horizontal swipes still turn pages.
 */
function MushafPageSurface({
  scrollable,
  pageWidth,
  pageHeight,
  resetKey,
  children,
}: {
  scrollable: boolean;
  pageWidth: number;
  pageHeight: number;
  resetKey: string | number;
  children: React.ReactNode;
}) {
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    if (scrollable) {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
  }, [resetKey, scrollable]);

  if (!scrollable) return <>{children}</>;
  return (
    <ScrollView
      ref={scrollRef}
      style={styles.pageScroll}
      showsVerticalScrollIndicator={false}
      bounces={false}
    >
      <View style={{ width: pageWidth, height: pageHeight }}>{children}</View>
    </ScrollView>
  );
}

export function HorizontalMushafPage({
  handleSetPage,
  topOffset,
  onEndOfMushafForward,
}: Props) {
  const player = useAudioPlayer(audioSource);
  const isFlipSoundEnabled = useAtomValue(flipSound);
  const mushafContrastValue = useAtomValue(mushafContrast);
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const numberingSystemValue = useAtomValue(mushafNumberingSystem);
  const ornamentStyleValue = useAtomValue(mushafOrnamentStyle);
  const surahNameFontValue = useAtomValue(mushafSurahNameFont);
  const fontVariantByLayout = useAtomValue(mushafFontVariantByLayout);
  const ahkamEnabledValue = useAtomValue(mushafAhkamEnabled);
  const panGestureSensitivityValue = useAtomValue(panGestureSensitivity);
  const pageFitModeValue = useAtomValue(pageFitMode);
  const lockPageToWidth = pageFitModeValue === 'width';

  const colorScheme = useAppColorScheme();
  const palette = useAppPalette();
  const paletteMode: PaletteMode = colorScheme === 'dark' ? 'dark' : 'light';
  const bookViewModeValue = useAtomValue(bookViewMode);
  const {
    width: windowWidth,
    height: windowHeight,
    isSpread: canUseWideLayout,
  } = useResponsiveLayout();
  const effectiveBookView = resolveEffectiveBookView(
    bookViewModeValue,
    canUseWideLayout,
  );
  const doublePageMode = effectiveBookView === 'double';
  const splitTafseerMode = effectiveBookView === 'tafseer';
  const { isPartiallyOpen: isTabletopPosture } = useFoldablePosture();
  const [postureCueVisible, setPostureCueVisible] = useState(false);
  const [splitPaneSize, setSplitPaneSize] = useState({ width: 0, height: 0 });
  const [singlePaneSize, setSinglePaneSize] = useState({ width: 0, height: 0 });
  const [spreadPaneSize, setSpreadPaneSize] = useState({
    width: 0,
    height: 0,
  });
  const { currentPage } = useCurrentPage();
  const { ayaData, surahData, specsData } = useQuranMetadata();
  const totalPages = specsData?.defaultNumberOfPages || 604;

  const [showTafseer, setShowTafseer] = useState(false);
  const [selectedAya, setSelectedAya] = useState<{
    surah: number;
    aya: number;
    wordId?: number;
    page?: number;
    wordText?: string;
    wordPosition?: number | null;
    charType?: string;
  }>({ surah: 1, aya: 1 });
  const tapSeqRef = useRef(0);

  const pageAyahs = useMemo(
    () => getPageAyahs(ayaData, currentPage),
    [ayaData, currentPage],
  );

  useEffect(() => {
    if (!splitTafseerMode || pageAyahs.length === 0) return;
    setSelectedAya((prev) => {
      const stillOnPage = pageAyahs.some(
        (item) => item.surah === prev.surah && item.aya === prev.aya,
      );
      if (stillOnPage) return prev;
      return { surah: pageAyahs[0].surah, aya: pageAyahs[0].aya };
    });
  }, [currentPage, pageAyahs, splitTafseerMode]);

  const activeAudioAyah = useAtomValue(audioActiveAyah);
  const activeAudioWord = useAtomValue(audioActiveWord);
  const isAudioVisible = useAtomValue(audioPlayerVisible);
  const isAhkamVisible = useAtomValue(ahkamPanelVisible);
  const showBottomMenu = useAtomValue(bottomMenuState);
  const displayMode = sanitizeReaderDisplayMode(
    useAtomValue(readerDisplayMode),
  );
  const ayahHighlightEnabled = useAtomValue(audioAyahHighlightEnabled);
  const setShowTopMenu = useSetAtom(topMenuState);
  const highlightedVerse = useMemo(
    () =>
      ayahHighlightEnabled && isAudioVisible && activeAudioAyah
        ? { surah: activeAudioAyah.surah, verse: activeAudioAyah.aya }
        : null,
    [activeAudioAyah, ayahHighlightEnabled, isAudioVisible],
  );
  const effectiveHighlightedVerse = useMemo(
    () =>
      highlightedVerse ??
      (splitTafseerMode
        ? { surah: selectedAya.surah, verse: selectedAya.aya }
        : null),
    [highlightedVerse, selectedAya.aya, selectedAya.surah, splitTafseerMode],
  );
  const layout = resolveMushafLayout(mushafRiwayaValue);
  const hasBottomDock =
    isAudioVisible ||
    (isAhkamVisible &&
      getAhkamAvailability(layout, ahkamEnabledValue) === 'available');
  // In Android immersive mode the system navigation bar is hidden so the page
  // can use the full bottom edge; in fullscreen mode (and iOS where the Home
  // Indicator stays visible) keep bottom safe-area padding above the system bar.
  const isAndroidImmersive =
    Platform.OS === 'android' && displayMode === 'immersive';
  const needsBottomSafeArea =
    !showBottomMenu && !hasBottomDock && !isAndroidImmersive;
  const safeAreaEdges = useMemo<Edge[]>(
    () => [
      ...(topOffset > 0 ? (['top'] as const) : []),
      ...(needsBottomSafeArea ? (['bottom'] as const) : []),
    ],
    [needsBottomSafeArea, topOffset],
  );
  const fontVariant = fontVariantByLayout[layout];
  const highlightedWords = useAudioHighlightedWords(
    ayahHighlightEnabled && isAudioVisible,
    activeAudioWord,
    layout,
  );
  const { word: wordHighlightColor, verse: verseHighlightColor } =
    getMushafHighlightColors(paletteMode);

  const spreadSlots = useMemo(
    () => buildSpreadSlots(currentPage, doublePageMode, totalPages),
    [currentPage, doublePageMode, totalPages],
  );
  const activeSpreadSlot = useMemo(
    () => spreadSlots.find((slot) => slot.isActive) ?? spreadSlots[0],
    [spreadSlots],
  );
  const activeSpreadPages = useMemo(
    () => activeSpreadSlot?.pages ?? [],
    [activeSpreadSlot],
  );

  const handleSplitPaneLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSplitPaneSize((previous) =>
      Math.abs(previous.width - width) < 0.5 &&
      Math.abs(previous.height - height) < 0.5
        ? previous
        : { width, height },
    );
  }, []);

  const handleSinglePaneLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSinglePaneSize((previous) =>
      Math.abs(previous.width - width) < 0.5 &&
      Math.abs(previous.height - height) < 0.5
        ? previous
        : { width, height },
    );
  }, []);

  const handleSpreadPaneLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSpreadPaneSize((previous) =>
      Math.abs(previous.width - width) < 0.5 &&
      Math.abs(previous.height - height) < 0.5
        ? previous
        : { width, height },
    );
  }, []);

  const singlePaneWidth =
    singlePaneSize.width > 0 ? singlePaneSize.width : windowWidth;
  const singlePaneHeight =
    singlePaneSize.height > 0 ? singlePaneSize.height : windowHeight;
  const splitFillHeight =
    splitTafseerMode &&
    shouldFillMushafHeight(splitPaneSize.width, splitPaneSize.height);
  const splitScrollVertically =
    splitTafseerMode &&
    lockPageToWidth &&
    shouldScrollMushafVertically(splitPaneSize.width, splitPaneSize.height);
  const singleFillHeight = shouldFillMushafHeight(
    singlePaneWidth,
    singlePaneHeight,
  );
  const singleScrollVertically =
    lockPageToWidth &&
    shouldScrollMushafVertically(singlePaneWidth, singlePaneHeight);
  const spreadScrollVertically =
    lockPageToWidth &&
    shouldScrollMushafVertically(spreadPaneSize.width, spreadPaneSize.height);
  const pageFillHeight = splitTafseerMode ? splitFillHeight : singleFillHeight;
  const pageScrollVertically = splitTafseerMode
    ? splitScrollVertically
    : singleScrollVertically;
  const pagePaneWidth = splitTafseerMode
    ? splitPaneSize.width
    : singlePaneWidth;
  const paneKey = doublePageMode
    ? `${Math.round(windowWidth)}x${Math.round(windowHeight)}:${Math.round(spreadPaneSize.width)}x${Math.round(spreadPaneSize.height)}:spread:${spreadScrollVertically ? 'scroll' : 'fill'}`
    : splitTafseerMode
      ? `${Math.round(splitPaneSize.width)}x${Math.round(splitPaneSize.height)}:${splitScrollVertically ? 'scroll' : splitFillHeight ? 'fill' : 'ratio'}`
      : `${Math.round(singlePaneWidth)}x${Math.round(singlePaneHeight)}:${singleScrollVertically ? 'scroll' : singleFillHeight ? 'fill' : 'ratio'}`;
  const viewportKey = `${layout}:${fontVariant ?? 'default'}:${effectiveBookView}:${pageFitModeValue}:${paneKey}`;

  useEffect(() => {
    prefetchAdjacentPages(layout, currentPage, totalPages);
  }, [currentPage, layout, totalPages]);

  const handleWordLongPress = useCallback(
    (data: WordClickedData, page: number) => {
      if (!data.surahNumber || !data.ayahNumber) return;
      markWordLongPress();
      triggerSelectionHaptic();
      setShowTopMenu(false);
      const tapId = ++tapSeqRef.current;
      setSelectedAya({
        surah: data.surahNumber,
        aya: data.ayahNumber,
        wordId: data.id,
        page,
        wordText: data.text,
        wordPosition: data.position,
        charType: data.charType,
      });
      if (!splitTafseerMode) {
        setShowTafseer(true);
      }

      if (data.charType === 'word') {
        void getAyahWordPosition(
          data.surahNumber,
          data.ayahNumber,
          data.id,
          layout,
        ).then((resolvedPosition) => {
          if (tapSeqRef.current !== tapId || resolvedPosition == null) return;
          setSelectedAya((prev) => ({
            ...prev,
            wordPosition: resolvedPosition,
          }));
        });
      }
    },
    [layout, setShowTopMenu, splitTafseerMode],
  );
  const { containerRef, webWordPressProps } = useWebWordLongPress((data) =>
    handleWordLongPress(data, currentPage),
  );
  const getWebWordPressProps = (page: number) =>
    Platform.OS === 'web'
      ? {
          onWordPress: (data: WordClickedData) =>
            handleWordLongPress(data, page),
        }
      : {};
  const selectedWordIdForPage = (page: number) =>
    (showTafseer || splitTafseerMode) && selectedAya.page === page
      ? (selectedAya.wordId ?? null)
      : null;

  const handlePageChange = useCallback(
    (delta: number) => {
      const atEndOfMushaf = doublePageMode
        ? getSpreadPages(currentPage, totalPages).includes(totalPages)
        : currentPage >= totalPages;
      if (delta > 0 && atEndOfMushaf) {
        onEndOfMushafForward?.();
        return;
      }

      const nextPage = stepSpreadPage(
        currentPage,
        delta,
        doublePageMode,
        totalPages,
      );
      if (nextPage === currentPage) return;

      handleSetPage(nextPage);

      if (isFlipSoundEnabled) {
        player.seekTo(0);
        player.play();
      }

      const isSurahStart = surahData.some((s) => s.startingPage === nextPage);
      if (isSurahStart) {
        triggerSelectionHaptic();
      }
    },
    [
      currentPage,
      doublePageMode,
      handleSetPage,
      isFlipSoundEnabled,
      onEndOfMushafForward,
      player,
      surahData,
      totalPages,
    ],
  );

  // Tabletop interaction cue only: slightly more deliberate swipes while the
  // hinge is partially open, reverting on fullyOpen/closed. Layout never reads
  // the hinge angle or posture.
  const effectivePanSensitivity =
    panGestureSensitivityValue * (isTabletopPosture ? 0.8 : 1);
  const { translateX, panGestureHandler } = usePanGestureHandler(
    handlePageChange,
    effectivePanSensitivity,
  );

  // Tap and pan live in one native RNGH v3 composition (T24): a JS Pressable
  // above the detector never receives the touch, so the tap gesture toggles the menu.
  const handlePageTap = usePageTapHandler();
  const handlePageTapRef = useRef(handlePageTap);
  handlePageTapRef.current = handlePageTap;
  const triggerPageTap = useCallback(() => {
    handlePageTapRef.current();
  }, []);
  const pageTapConfig = useMemo(
    () => ({
      onDeactivate: (event: { canceled: boolean }) => {
        'worklet';
        if (!event.canceled) {
          scheduleOnRN(triggerPageTap);
        }
      },
    }),
    [triggerPageTap],
  );
  const pageTapGesture = useTapGesture(pageTapConfig);
  const readerGesture = useExclusiveGestures(panGestureHandler, pageTapGesture);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        handlePageChange(1);
      } else if (e.key === 'ArrowRight') {
        handlePageChange(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handlePageChange]);

  const animatedStyle = useAnimatedStyle(() => {
    const maxTranslateX = PAN_GESTURE_CONFIG.MAX_TRANSLATION_X;
    const clampedTranslateX = Math.max(
      -maxTranslateX,
      Math.min(translateX.value, maxTranslateX),
    );
    const shadowOpacity = Math.min(
      0.5,
      Math.abs(clampedTranslateX) / maxTranslateX,
    );
    const opacity = Math.max(
      0.85,
      1 - Math.abs(clampedTranslateX) / maxTranslateX,
    );

    return {
      transform: [{ translateX: clampedTranslateX }],
      shadowOpacity,
      opacity,
    };
  });

  useEffect(() => {
    if (!isTabletopPosture) {
      setPostureCueVisible(false);
      return;
    }
    setPostureCueVisible(true);
    const timer = setTimeout(() => setPostureCueVisible(false), 2600);
    return () => clearTimeout(timer);
  }, [isTabletopPosture]);

  const readerTheme = paletteMode;
  const pageBackground = resolveMushafSurface(
    palette,
    paletteMode,
    mushafContrastValue,
  );
  const spineColor = isTabletopPosture
    ? colorScheme === 'dark'
      ? 'rgba(255,255,255,0.55)'
      : 'rgba(0,0,0,0.5)'
    : colorScheme === 'dark'
      ? 'rgba(255,255,255,0.14)'
      : 'rgba(0,0,0,0.12)';

  const mushafDeckContent = (
    <GestureDetector gesture={readerGesture}>
      <Animated.View
        style={[
          styles.readerContainer,
          { backgroundColor: pageBackground },
          animatedStyle,
        ]}
      >
        <SafeAreaView style={styles.safeArea} edges={safeAreaEdges}>
          <View ref={containerRef} style={styles.deckContainer}>
            <SharedFitScaleGroup
              requiredPages={activeSpreadPages}
              resetKey={viewportKey}
            >
              {(getScaleProps) => {
                if (!activeSpreadSlot) return null;
                const rightPage = activeSpreadSlot.pages[0];
                const leftPage =
                  activeSpreadSlot.pages.length === 2
                    ? activeSpreadSlot.pages[1]
                    : undefined;

                return (
                  <View
                    key={doublePageMode ? 'spread' : 'single'}
                    style={[styles.spreadLayer, styles.activeLayer]}
                  >
                    {doublePageMode && leftPage !== undefined ? (
                      <View style={styles.spreadRow}>
                        <View
                          style={[
                            styles.spreadPane,
                            lockPageToWidth
                              ? styles.spreadPaneFillWidth
                              : styles.spreadPaneFitHeight,
                          ]}
                          onLayout={handleSpreadPaneLayout}
                        >
                          <MushafPageSurface
                            scrollable={spreadScrollVertically}
                            pageWidth={spreadPaneSize.width}
                            pageHeight={
                              spreadPaneSize.width / MUSHAF_PAGE_RATIO
                            }
                            resetKey={`${leftPage}-${rightPage}`}
                          >
                            <MushafTextScaler
                              fillHeight={!spreadScrollVertically}
                            >
                              <OpenQuranViewRN
                                key={`${viewportKey}:left`}
                                page={leftPage}
                                selectedWordId={selectedWordIdForPage(leftPage)}
                                mushafLayout={layout}
                                theme={readerTheme}
                                backgroundColor={pageBackground}
                                fit="height"
                                highlightedWords={highlightedWords}
                                wordHighlightColor={wordHighlightColor}
                                highlightedVerse={effectiveHighlightedVerse}
                                verseHighlightColor={verseHighlightColor}
                                numberingSystem={numberingSystemValue}
                                ornamentStyle={ornamentStyleValue}
                                surahNameFont={surahNameFontValue}
                                ahkam={ahkamEnabledValue}
                                fontVariant={fontVariant}
                                width={
                                  spreadScrollVertically
                                    ? spreadPaneSize.width
                                    : undefined
                                }
                                {...getPageSizingProps(leftPage, {
                                  fillHeight: !spreadScrollVertically,
                                })}
                                {...getScaleProps(leftPage)}
                                onWordLongPress={(data) =>
                                  handleWordLongPress(data, leftPage)
                                }
                                {...webWordPressProps}
                                {...getWebWordPressProps(leftPage)}
                              />
                            </MushafTextScaler>
                          </MushafPageSurface>
                        </View>
                        <View
                          style={[
                            styles.spineDivider,
                            { backgroundColor: spineColor },
                          ]}
                        />
                        <View
                          style={[
                            styles.spreadPane,
                            lockPageToWidth
                              ? styles.spreadPaneFillWidth
                              : styles.spreadPaneFitHeight,
                          ]}
                        >
                          <MushafPageSurface
                            scrollable={spreadScrollVertically}
                            pageWidth={spreadPaneSize.width}
                            pageHeight={
                              spreadPaneSize.width / MUSHAF_PAGE_RATIO
                            }
                            resetKey={`${leftPage}-${rightPage}`}
                          >
                            <MushafTextScaler
                              fillHeight={!spreadScrollVertically}
                            >
                              <OpenQuranViewRN
                                key={`${viewportKey}:right`}
                                page={rightPage}
                                selectedWordId={selectedWordIdForPage(
                                  rightPage,
                                )}
                                mushafLayout={layout}
                                theme={readerTheme}
                                backgroundColor={pageBackground}
                                fit="height"
                                highlightedWords={highlightedWords}
                                wordHighlightColor={wordHighlightColor}
                                highlightedVerse={effectiveHighlightedVerse}
                                verseHighlightColor={verseHighlightColor}
                                numberingSystem={numberingSystemValue}
                                ornamentStyle={ornamentStyleValue}
                                surahNameFont={surahNameFontValue}
                                ahkam={ahkamEnabledValue}
                                fontVariant={fontVariant}
                                width={
                                  spreadScrollVertically
                                    ? spreadPaneSize.width
                                    : undefined
                                }
                                {...getPageSizingProps(rightPage, {
                                  fillHeight: !spreadScrollVertically,
                                })}
                                {...getScaleProps(rightPage)}
                                onWordLongPress={(data) =>
                                  handleWordLongPress(data, rightPage)
                                }
                                {...webWordPressProps}
                                {...getWebWordPressProps(rightPage)}
                              />
                            </MushafTextScaler>
                          </MushafPageSurface>
                        </View>
                      </View>
                    ) : (
                      <View
                        style={styles.singlePane}
                        onLayout={handleSinglePaneLayout}
                      >
                        <MushafPageSurface
                          scrollable={pageScrollVertically}
                          pageWidth={pagePaneWidth}
                          pageHeight={pagePaneWidth / MUSHAF_PAGE_RATIO}
                          resetKey={rightPage}
                        >
                          <MushafTextScaler fillHeight={pageFillHeight}>
                            <OpenQuranViewRN
                              key={viewportKey}
                              page={rightPage}
                              selectedWordId={selectedWordIdForPage(rightPage)}
                              mushafLayout={layout}
                              theme={readerTheme}
                              backgroundColor={pageBackground}
                              fit="height"
                              highlightedWords={highlightedWords}
                              wordHighlightColor={wordHighlightColor}
                              highlightedVerse={effectiveHighlightedVerse}
                              verseHighlightColor={verseHighlightColor}
                              numberingSystem={numberingSystemValue}
                              ornamentStyle={ornamentStyleValue}
                              surahNameFont={surahNameFontValue}
                              ahkam={ahkamEnabledValue}
                              fontVariant={fontVariant}
                              width={
                                pageScrollVertically ? pagePaneWidth : undefined
                              }
                              {...getPageSizingProps(rightPage, {
                                fillHeight: pageFillHeight,
                              })}
                              onWordLongPress={(data) =>
                                handleWordLongPress(data, rightPage)
                              }
                              {...webWordPressProps}
                              {...getWebWordPressProps(rightPage)}
                            />
                          </MushafTextScaler>
                        </MushafPageSurface>
                      </View>
                    )}
                  </View>
                );
              }}
            </SharedFitScaleGroup>
          </View>
          {postureCueVisible ? (
            <View
              pointerEvents="none"
              style={styles.postureCue}
              accessibilityLiveRegion="polite"
            >
              <Text
                style={[
                  styles.postureCueText,
                  {
                    color: readerTheme === 'dark' ? '#f5f5f5' : '#1f1f1f',
                    backgroundColor:
                      readerTheme === 'dark'
                        ? 'rgba(18,18,18,0.82)'
                        : 'rgba(255,255,255,0.9)',
                  },
                ]}
              >
                وضع الطاولة
              </Text>
            </View>
          ) : null}
        </SafeAreaView>
      </Animated.View>
    </GestureDetector>
  );

  if (splitTafseerMode) {
    return (
      <View style={[styles.splitRow, { backgroundColor: pageBackground }]}>
        <View style={styles.splitMushafPane} onLayout={handleSplitPaneLayout}>
          {mushafDeckContent}
        </View>
        <View style={[styles.spineDivider, { backgroundColor: spineColor }]} />
        <View style={styles.splitTafseerPane}>
          <SafeAreaView style={styles.safeArea} edges={safeAreaEdges}>
            <SplitTafseerPane
              currentPage={currentPage}
              selectedAya={selectedAya}
            />
          </SafeAreaView>
        </View>
      </View>
    );
  }

  return (
    <>
      {mushafDeckContent}
      <TafseerPopup
        show={showTafseer}
        setShow={setShowTafseer}
        aya={selectedAya.aya}
        surah={selectedAya.surah}
        wordText={selectedAya.wordText}
        wordPosition={selectedAya.wordPosition}
        charType={selectedAya.charType}
      />
    </>
  );
}

const styles = StyleSheet.create({
  readerContainer: {
    width: '100%',
    flex: 1,
    overflow: 'hidden',
  },
  safeArea: {
    flex: 1,
    width: '100%',
  },
  deckContainer: {
    flex: 1,
    width: '100%',
    position: 'relative',
  },
  spreadLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  activeLayer: {
    opacity: 1,
    zIndex: 2,
  },
  pageScroll: {
    flex: 1,
    width: '100%',
  },
  singlePane: {
    flex: 1,
    width: '100%',
    ...layoutDirectionStyle('ltr'),
  },
  spreadRow: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    ...layoutDirectionStyle('ltr'),
    justifyContent: 'center',
    alignItems: 'stretch',
  },
  spreadPane: {
    height: '100%',
  },
  spreadPaneFillWidth: {
    flex: 1,
    minWidth: 0,
  },
  spreadPaneFitHeight: {
    aspectRatio: MUSHAF_PAGE_RATIO,
    maxWidth: '49.95%',
  },
  splitRow: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    ...layoutDirectionStyle('ltr'),
    alignItems: 'stretch',
  },
  splitMushafPane: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    overflow: 'hidden',
  },
  splitTafseerPane: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    overflow: 'hidden',
  },
  spineDivider: {
    width: 1,
    height: '100%',
  },
  postureCue: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 5,
  },
  postureCueText: {
    fontFamily: 'Tajawal_500Medium',
    fontSize: 13,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    overflow: 'hidden',
  },
});
