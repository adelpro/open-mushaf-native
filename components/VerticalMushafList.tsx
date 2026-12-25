import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native';

import { useAtomValue, useSetAtom } from 'jotai/react';
import {
  type MushafLayout,
  type WordClickedData,
  type WordLocation,
} from 'open-quran-view/core';
import {
  getAyahWordPosition,
  type NumberingSystem,
  OpenQuranViewRN,
  type OrnamentChoice,
  type SurahNameFontId,
} from 'open-quran-view/view/rn';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';

import { type PaletteMode, resolveMushafSurface } from '@/constants';
import {
  useAppColorScheme,
  useAppPalette,
  useAudioHighlightedWords,
  usePageTapHandler,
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
  mushafAhkamEnabled,
  mushafContrast,
  mushafFontVariantByLayout,
  mushafNumberingSystem,
  mushafOrnamentStyle,
  mushafRiwaya,
  mushafSurahNameFont,
  pageFitMode,
  readerDisplayMode,
  topMenuState,
} from '@/jotai/atoms';
import { type Page } from '@/types';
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
import { MUSHAF_PAGE_RATIO } from '@/utils/mushafScale';
import { markWordLongPress } from '@/utils/readerGestures';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';
import {
  getVerticalRowCount,
  getVerticalRowIndexForPage,
  getVerticalRowMetrics,
  getVerticalRowPages,
  resolveVerticalRowForOffset,
  type VerticalRow,
} from '@/utils/verticalReading';

import { MushafTextScaler } from './MushafTextScaler';
import {
  SharedFitScaleGroup,
  type SharedFitScaleProps,
} from './SharedFitScaleGroup';
import { SplitTafseerPane } from './SplitTafseerPane';
import { TafseerPopup } from './TafseerPopup';

interface Props {
  currentPage: number;
  totalPages: number;
  isTemporaryNavigation: boolean;
  backgroundColor: string;
  onVisiblePageChange: (page: number) => void;
}

interface SelectedAya {
  surah: number;
  aya: number;
  wordId?: number;
  page?: number;
  wordText?: string;
  wordPosition?: number | null;
  charType?: string;
}

export function VerticalMushafList({
  currentPage,
  totalPages,
  isTemporaryNavigation,
  onVisiblePageChange,
}: Props) {
  const listRef = useRef<FlatList<VerticalRow>>(null);
  const visibleRowRef = useRef(0);
  const pendingInitialScrollRef = useRef(false);
  const onVisiblePageChangeRef = useRef<(page: number) => void>(
    () => undefined,
  );
  const [listHeight, setListHeight] = useState(0);
  const [listWidth, setListWidth] = useState(0);
  const [showTafseer, setShowTafseer] = useState(false);
  const [selectedAya, setSelectedAya] = useState<SelectedAya>({
    surah: 1,
    aya: 1,
  });
  const tapSeqRef = useRef(0);

  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const numberingSystemValue = useAtomValue(mushafNumberingSystem);
  const ornamentStyleValue = useAtomValue(mushafOrnamentStyle);
  const surahNameFontValue = useAtomValue(mushafSurahNameFont);
  const fontVariantByLayout = useAtomValue(mushafFontVariantByLayout);
  const ahkamEnabledValue = useAtomValue(mushafAhkamEnabled);
  const mushafContrastValue = useAtomValue(mushafContrast);
  const bookViewModeValue = useAtomValue(bookViewMode);
  const pageFitModeValue = useAtomValue(pageFitMode);
  const colorScheme = useAppColorScheme();
  const palette = useAppPalette();
  const paletteMode: PaletteMode = colorScheme === 'dark' ? 'dark' : 'light';
  const { isSpread: canUseWideLayout } = useResponsiveLayout();
  const { ayaData } = useQuranMetadata();
  const effectiveBookView = resolveEffectiveBookView(
    bookViewModeValue,
    canUseWideLayout,
  );
  const splitTafseerMode = effectiveBookView === 'tafseer';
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
  const handlePageTap = usePageTapHandler();
  const handlePageTapRef = useRef(handlePageTap);
  handlePageTapRef.current = handlePageTap;
  const pageTapConfig = useMemo(
    () => ({
      runOnJS: true,
      onDeactivate: (event: { canceled: boolean }) => {
        if (!event.canceled) {
          handlePageTapRef.current();
        }
      },
    }),
    [],
  );
  const pageTapGesture = useTapGesture(pageTapConfig);
  const layout = resolveMushafLayout(mushafRiwayaValue);
  const hasBottomDock =
    isAudioVisible ||
    (isAhkamVisible &&
      getAhkamAvailability(layout, ahkamEnabledValue) === 'available');
  const isAndroidImmersive =
    Platform.OS === 'android' && displayMode === 'immersive';
  const needsBottomSafeArea =
    !showBottomMenu && !hasBottomDock && !isAndroidImmersive;
  const safeAreaEdges = useMemo<Edge[]>(
    () => [
      ...(isTemporaryNavigation ? [] : (['top'] as const)),
      ...(needsBottomSafeArea ? (['bottom'] as const) : []),
    ],
    [isTemporaryNavigation, needsBottomSafeArea],
  );
  const fontVariant = fontVariantByLayout[layout];
  const highlightedVerse = useMemo(
    () =>
      ayahHighlightEnabled && isAudioVisible && activeAudioAyah
        ? { surah: activeAudioAyah.surah, verse: activeAudioAyah.aya }
        : null,
    [activeAudioAyah, ayahHighlightEnabled, isAudioVisible],
  );
  const highlightedWords = useAudioHighlightedWords(
    ayahHighlightEnabled && isAudioVisible,
    activeAudioWord,
    layout,
  );
  const { word: wordHighlightColor, verse: verseHighlightColor } =
    getMushafHighlightColors(paletteMode);

  const effectiveTotalPages = totalPages || 604;
  const rows = useMemo<VerticalRow[]>(() => {
    const count = getVerticalRowCount(effectiveTotalPages, effectiveBookView);
    return Array.from({ length: count }, (_, index) => ({
      index,
      pages: getVerticalRowPages(index, effectiveBookView, effectiveTotalPages),
    }));
  }, [effectiveBookView, effectiveTotalPages]);
  const metrics = useMemo(
    () =>
      getVerticalRowMetrics(
        listWidth,
        listHeight,
        effectiveBookView,
        pageFitModeValue,
      ),
    [effectiveBookView, listHeight, listWidth, pageFitModeValue],
  );
  const { rowHeight, paneWidth, fillHeight } = metrics;
  const layoutReady = listHeight > 0 && listWidth > 0 && rowHeight > 0;

  const currentRowIndex = getVerticalRowIndexForPage(
    currentPage,
    effectiveBookView,
    effectiveTotalPages,
  );
  const currentRowIndexRef = useRef(currentRowIndex);
  currentRowIndexRef.current = currentRowIndex;
  const listKey = `${effectiveBookView}:${pageFitModeValue}:${Math.round(listWidth)}x${Math.round(listHeight)}`;
  const listKeyRef = useRef(listKey);
  if (listKeyRef.current !== listKey) {
    listKeyRef.current = listKey;
    visibleRowRef.current = currentRowIndex;
    pendingInitialScrollRef.current = currentRowIndex > 0;
  } else if (
    visibleRowRef.current === 0 &&
    currentRowIndex !== 0 &&
    !layoutReady
  ) {
    visibleRowRef.current = currentRowIndex;
  }

  const readerTheme = paletteMode;
  const pageBackground = resolveMushafSurface(
    palette,
    paletteMode,
    mushafContrastValue,
  );
  const spineColor =
    colorScheme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)';

  useEffect(() => {
    onVisiblePageChangeRef.current = onVisiblePageChange;
  }, [onVisiblePageChange]);

  useEffect(() => {
    prefetchAdjacentPages(layout, currentPage, effectiveTotalPages);
  }, [currentPage, effectiveTotalPages, layout]);

  const currentPageAyahs = useMemo(
    () => getPageAyahs(ayaData, currentPage),
    [ayaData, currentPage],
  );
  useEffect(() => {
    if (!splitTafseerMode || currentPageAyahs.length === 0) return;
    setSelectedAya((prev) => {
      const stillOnPage = currentPageAyahs.some(
        (item) => item.surah === prev.surah && item.aya === prev.aya,
      );
      if (stillOnPage) return prev;
      return {
        surah: currentPageAyahs[0].surah,
        aya: currentPageAyahs[0].aya,
        page: currentPage,
      };
    });
  }, [currentPage, currentPageAyahs, splitTafseerMode]);

  useEffect(() => {
    if (currentRowIndex === visibleRowRef.current) return;
    visibleRowRef.current = currentRowIndex;
    pendingInitialScrollRef.current = false;
    listRef.current?.scrollToIndex({
      index: currentRowIndex,
      animated: false,
    });
  }, [currentRowIndex]);

  // Safety net: if the native list never emits the programmatic initial
  // scroll event (e.g. clamped content), stop ignoring scroll updates.
  useEffect(() => {
    if (!layoutReady || !pendingInitialScrollRef.current) return;
    const timer = setTimeout(() => {
      pendingInitialScrollRef.current = false;
    }, 600);
    return () => clearTimeout(timer);
  }, [layoutReady, listKey]);

  const handleListLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && Math.abs(width - listWidth) >= 0.5) {
      setListWidth(width);
    }
    if (height > 0 && Math.abs(height - listHeight) >= 0.5) {
      setListHeight(height);
    }
  };

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!(rowHeight > 0) || !(listHeight > 0) || rows.length === 0) return;
      const y = event.nativeEvent.contentOffset.y;
      if (pendingInitialScrollRef.current) {
        const expectedOffset = currentRowIndexRef.current * rowHeight;
        if (Math.abs(y - expectedOffset) > 1) return;
        pendingInitialScrollRef.current = false;
      }
      const rowIndex = resolveVerticalRowForOffset(
        y,
        listHeight,
        rowHeight,
        rows.length,
      );
      if (rowIndex === null || rowIndex === visibleRowRef.current) return;
      visibleRowRef.current = rowIndex;
      const primaryPage = rows[rowIndex]?.pages[0];
      if (primaryPage !== undefined) {
        onVisiblePageChangeRef.current(primaryPage);
      }
    },
    [listHeight, rowHeight, rows],
  );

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

  const rowViewportKey = `${layout}:${fontVariant ?? 'default'}:${effectiveBookView}:${pageFitModeValue}:${Math.round(paneWidth)}x${Math.round(rowHeight)}:${fillHeight ? 'fill' : 'ratio'}`;
  const extraData = [
    Math.round(listWidth),
    Math.round(listHeight),
    Math.round(rowHeight),
    effectiveBookView,
    pageFitModeValue,
    layout,
    readerTheme,
    pageBackground,
    highlightedVerse?.surah ?? '',
    highlightedVerse?.verse ?? '',
    activeAudioWord?.position ?? '',
    highlightedWords?.[0]?.id ?? '',
    wordHighlightColor,
    verseHighlightColor,
    numberingSystemValue,
    ornamentStyleValue,
    surahNameFontValue,
    ahkamEnabledValue,
    fontVariant ?? '',
    showTafseer ? `${selectedAya.page ?? ''}:${selectedAya.wordId ?? ''}` : '',
    splitTafseerMode
      ? `${selectedAya.surah}:${selectedAya.aya}:${selectedAya.page ?? ''}:${selectedAya.wordId ?? ''}`
      : '',
  ].join('-');

  return (
    <>
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: pageBackground }]}
        edges={safeAreaEdges}
      >
        <GestureDetector gesture={pageTapGesture}>
          <View style={styles.listContainer} onLayout={handleListLayout}>
            {layoutReady && (
              <FlatList
                key={listKey}
                ref={listRef}
                data={rows}
                keyExtractor={(row) => row.pages.join('-')}
                renderItem={({ item }) => (
                  <VerticalMushafRow
                    row={item}
                    rowHeight={rowHeight}
                    fillHeight={fillHeight}
                    effectiveBookView={effectiveBookView}
                    pageFitModeValue={pageFitModeValue}
                    layout={layout}
                    readerTheme={readerTheme}
                    pageBackground={pageBackground}
                    spineColor={spineColor}
                    highlightedWords={highlightedWords}
                    wordHighlightColor={wordHighlightColor}
                    highlightedVerse={highlightedVerse}
                    verseHighlightColor={verseHighlightColor}
                    numberingSystem={numberingSystemValue}
                    ornamentStyle={ornamentStyleValue}
                    surahNameFont={surahNameFontValue}
                    ahkam={ahkamEnabledValue}
                    fontVariant={fontVariant}
                    rowViewportKey={rowViewportKey}
                    showTafseer={showTafseer}
                    selectedAya={selectedAya}
                    ayaData={ayaData}
                    onWordLongPress={handleWordLongPress}
                  />
                )}
                getItemLayout={(_, index) => ({
                  length: rowHeight,
                  offset: rowHeight * index,
                  index,
                })}
                initialScrollIndex={currentRowIndex}
                initialNumToRender={1}
                maxToRenderPerBatch={2}
                windowSize={5}
                updateCellsBatchingPeriod={50}
                removeClippedSubviews={false}
                extraData={extraData}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </GestureDetector>
      </SafeAreaView>
      <TafseerPopup
        show={showTafseer && !splitTafseerMode}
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

interface VerticalMushafRowProps {
  row: VerticalRow;
  rowHeight: number;
  fillHeight: boolean;
  effectiveBookView: 'single' | 'double' | 'tafseer';
  pageFitModeValue: 'width' | 'height';
  layout: MushafLayout;
  readerTheme: 'light' | 'dark';
  pageBackground: string;
  spineColor: string;
  highlightedWords?: WordLocation[];
  wordHighlightColor: string;
  highlightedVerse: { surah: number; verse: number } | null;
  verseHighlightColor: string;
  numberingSystem: NumberingSystem;
  ornamentStyle: OrnamentChoice;
  surahNameFont: SurahNameFontId;
  ahkam: boolean;
  fontVariant?: string;
  rowViewportKey: string;
  showTafseer: boolean;
  selectedAya: SelectedAya;
  ayaData: Page[];
  onWordLongPress: (data: WordClickedData, page: number) => void;
}

function VerticalMushafRow({
  row,
  rowHeight,
  fillHeight,
  effectiveBookView,
  pageFitModeValue,
  layout,
  readerTheme,
  pageBackground,
  spineColor,
  highlightedWords,
  wordHighlightColor,
  highlightedVerse,
  verseHighlightColor,
  numberingSystem,
  ornamentStyle,
  surahNameFont,
  ahkam,
  fontVariant,
  rowViewportKey,
  showTafseer,
  selectedAya,
  ayaData,
  onWordLongPress,
}: VerticalMushafRowProps) {
  const doublePageMode = effectiveBookView === 'double';
  const splitTafseerMode = effectiveBookView === 'tafseer';
  const rightPage = row.pages[0];
  const leftPage = doublePageMode ? row.pages[1] : undefined;

  const pageAyahs = useMemo(
    () =>
      splitTafseerMode && rightPage !== undefined
        ? getPageAyahs(ayaData, rightPage)
        : [],
    [ayaData, rightPage, splitTafseerMode],
  );
  const selectedOnPage =
    rightPage !== undefined &&
    selectedAya.page === rightPage &&
    pageAyahs.some(
      (item) =>
        item.surah === selectedAya.surah && item.aya === selectedAya.aya,
    );
  const rowTafseerAya = selectedOnPage
    ? selectedAya
    : pageAyahs[0]
      ? {
          surah: pageAyahs[0].surah,
          aya: pageAyahs[0].aya,
          page: rightPage,
        }
      : { surah: 1, aya: 1, page: rightPage };
  const rowHighlightedVerse = splitTafseerMode
    ? (highlightedVerse ?? {
        surah: rowTafseerAya.surah,
        verse: rowTafseerAya.aya,
      })
    : highlightedVerse;

  const selectedWordIdForPage = (page: number) =>
    (showTafseer || splitTafseerMode) && selectedAya.page === page
      ? (selectedAya.wordId ?? null)
      : null;

  const commonPageProps = {
    layout,
    readerTheme,
    pageBackground,
    highlightedWords,
    wordHighlightColor,
    highlightedVerse: rowHighlightedVerse,
    verseHighlightColor,
    numberingSystem,
    ornamentStyle,
    surahNameFont,
    ahkam,
    fontVariant,
    onWordLongPress,
    selectedWordIdForPage,
  };

  if (splitTafseerMode && rightPage !== undefined) {
    return (
      <View style={[styles.row, { height: rowHeight }]}>
        <View style={styles.splitRow}>
          <View style={styles.splitPane}>
            <VerticalPagePane
              {...commonPageProps}
              page={rightPage}
              fillHeight={fillHeight}
              viewportKey={`${rowViewportKey}:tafseer:${rightPage}`}
            />
          </View>
          <View
            style={[styles.spineDivider, { backgroundColor: spineColor }]}
          />
          <View style={styles.splitPane}>
            <SplitTafseerPane
              currentPage={rightPage}
              selectedAya={{
                surah: rowTafseerAya.surah,
                aya: rowTafseerAya.aya,
                wordText: selectedOnPage ? selectedAya.wordText : undefined,
                wordPosition: selectedOnPage
                  ? selectedAya.wordPosition
                  : undefined,
                charType: selectedOnPage ? selectedAya.charType : undefined,
              }}
            />
          </View>
        </View>
      </View>
    );
  }

  if (doublePageMode && rightPage !== undefined) {
    const spreadFillHeight = pageFitModeValue === 'height';
    return (
      <View style={[styles.row, { height: rowHeight }]}>
        <SharedFitScaleGroup
          requiredPages={row.pages}
          resetKey={rowViewportKey}
        >
          {(getScaleProps) => (
            <View style={styles.spreadRow}>
              {leftPage !== undefined ? (
                <>
                  <View
                    style={
                      pageFitModeValue === 'width'
                        ? styles.spreadPaneFill
                        : styles.spreadPaneFit
                    }
                  >
                    <VerticalPagePane
                      {...commonPageProps}
                      page={leftPage}
                      fillHeight={spreadFillHeight}
                      viewportKey={`${rowViewportKey}:left:${leftPage}`}
                      fitScaleProps={getScaleProps(leftPage)}
                    />
                  </View>
                  <View
                    style={[
                      styles.spineDivider,
                      { backgroundColor: spineColor },
                    ]}
                  />
                </>
              ) : null}
              <View
                style={
                  pageFitModeValue === 'width'
                    ? styles.spreadPaneFill
                    : styles.spreadPaneFit
                }
              >
                <VerticalPagePane
                  {...commonPageProps}
                  page={rightPage}
                  fillHeight={spreadFillHeight}
                  viewportKey={`${rowViewportKey}:right:${rightPage}`}
                  fitScaleProps={getScaleProps(rightPage)}
                />
              </View>
            </View>
          )}
        </SharedFitScaleGroup>
      </View>
    );
  }

  if (rightPage === undefined) return null;
  return (
    <View style={[styles.row, { height: rowHeight }]}>
      <View style={styles.singlePane}>
        <VerticalPagePane
          {...commonPageProps}
          page={rightPage}
          fillHeight={fillHeight}
          viewportKey={`${rowViewportKey}:single:${rightPage}`}
        />
      </View>
    </View>
  );
}

interface VerticalPagePaneProps {
  page: number;
  fillHeight: boolean;
  layout: MushafLayout;
  readerTheme: 'light' | 'dark';
  pageBackground: string;
  highlightedWords?: WordLocation[];
  wordHighlightColor: string;
  highlightedVerse: { surah: number; verse: number } | null;
  verseHighlightColor: string;
  numberingSystem: NumberingSystem;
  ornamentStyle: OrnamentChoice;
  surahNameFont: SurahNameFontId;
  ahkam: boolean;
  fontVariant?: string;
  viewportKey: string;
  fitScaleProps?: SharedFitScaleProps;
  selectedWordIdForPage: (page: number) => number | null;
  onWordLongPress: (data: WordClickedData, page: number) => void;
}

function VerticalPagePane({
  page,
  fillHeight,
  layout,
  readerTheme,
  pageBackground,
  highlightedWords,
  wordHighlightColor,
  highlightedVerse,
  verseHighlightColor,
  numberingSystem,
  ornamentStyle,
  surahNameFont,
  ahkam,
  fontVariant,
  viewportKey,
  fitScaleProps,
  selectedWordIdForPage,
  onWordLongPress,
}: VerticalPagePaneProps) {
  const handleLongPress = useCallback(
    (data: WordClickedData) => onWordLongPress(data, page),
    [onWordLongPress, page],
  );
  const { containerRef, webWordPressProps } =
    useWebWordLongPress(handleLongPress);

  return (
    <View ref={containerRef} style={styles.pagePane}>
      <MushafTextScaler fillHeight={fillHeight}>
        <OpenQuranViewRN
          key={viewportKey}
          selectedWordId={selectedWordIdForPage(page)}
          page={page}
          mushafLayout={layout}
          theme={readerTheme}
          backgroundColor={pageBackground}
          fit="height"
          highlightedWords={highlightedWords}
          wordHighlightColor={wordHighlightColor}
          highlightedVerse={highlightedVerse}
          verseHighlightColor={verseHighlightColor}
          numberingSystem={numberingSystem}
          ornamentStyle={ornamentStyle}
          surahNameFont={surahNameFont}
          ahkam={ahkam}
          fontVariant={fontVariant}
          {...getPageSizingProps(page, { fillHeight })}
          {...fitScaleProps}
          onWordLongPress={handleLongPress}
          {...webWordPressProps}
        />
      </MushafTextScaler>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
  },
  listContainer: {
    flex: 1,
    width: '100%',
  },
  row: {
    width: '100%',
    overflow: 'hidden',
    ...layoutDirectionStyle('ltr'),
  },
  singlePane: {
    flex: 1,
    width: '100%',
  },
  pagePane: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  splitRow: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    ...layoutDirectionStyle('ltr'),
    alignItems: 'stretch',
  },
  splitPane: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    overflow: 'hidden',
  },
  spreadRow: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    ...layoutDirectionStyle('ltr'),
    justifyContent: 'center',
    alignItems: 'stretch',
  },
  spreadPaneFill: {
    flex: 1,
    minWidth: 0,
    height: '100%',
  },
  spreadPaneFit: {
    height: '100%',
    aspectRatio: MUSHAF_PAGE_RATIO,
    maxWidth: '49.95%',
  },
  spineDivider: {
    width: 1,
    height: '100%',
  },
});
