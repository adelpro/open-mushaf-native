import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { LayoutChangeEvent, Platform, StyleSheet, View } from 'react-native';

import { FlashList, FlashListRef, ViewToken } from '@shopify/flash-list';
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
  useWebWordLongPress,
} from '@/hooks';
import {
  ahkamPanelVisible,
  audioActiveAyah,
  audioActiveWord,
  audioAyahHighlightEnabled,
  audioPlayerVisible,
  bottomMenuState,
  mushafAhkamEnabled,
  mushafContrast,
  mushafFontVariantByLayout,
  mushafNumberingSystem,
  mushafOrnamentStyle,
  mushafRiwaya,
  mushafSurahNameFont,
  readerDisplayMode,
  topMenuState,
} from '@/jotai/atoms';
import { getAhkamAvailability } from '@/utils/ahkamCapability';
import { sanitizeReaderDisplayMode } from '@/utils/displayMode';
import { layoutDirectionStyle } from '@/utils/layoutDirection';
import { getMushafHighlightColors } from '@/utils/mushafHighlight';
import {
  getPageSizingProps,
  prefetchAdjacentPages,
  resolveMushafLayout,
} from '@/utils/mushafLayout';
import { shouldFillMushafHeight } from '@/utils/mushafScale';
import { markWordLongPress } from '@/utils/readerGestures';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';
import { resolvePrimaryVisiblePage } from '@/utils/verticalReading';

import { MushafTextScaler } from './MushafTextScaler';
import { TafseerPopup } from './TafseerPopup';

const noop = () => undefined;

interface Props {
  currentPage: number;
  totalPages: number;
  isTemporaryNavigation: boolean;
  backgroundColor: string;
  onVisiblePageChange: (page: number) => void;
}

export function VerticalMushafList({
  currentPage,
  totalPages,
  isTemporaryNavigation,
  onVisiblePageChange,
}: Props) {
  const listRef = useRef<FlashListRef<number>>(null);
  const visiblePageRef = useRef(currentPage);
  const onVisiblePageChangeRef = useRef<(page: number) => void>(noop);
  const [listHeight, setListHeight] = useState(0);
  const [listWidth, setListWidth] = useState(0);
  const currentPageRef = useRef(currentPage);
  const previousListSizeRef = useRef({ width: 0, height: 0 });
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

  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const numberingSystemValue = useAtomValue(mushafNumberingSystem);
  const ornamentStyleValue = useAtomValue(mushafOrnamentStyle);
  const surahNameFontValue = useAtomValue(mushafSurahNameFont);
  const fontVariantByLayout = useAtomValue(mushafFontVariantByLayout);
  const ahkamEnabledValue = useAtomValue(mushafAhkamEnabled);
  const mushafContrastValue = useAtomValue(mushafContrast);
  const colorScheme = useAppColorScheme();
  const palette = useAppPalette();
  const paletteMode: PaletteMode = colorScheme === 'dark' ? 'dark' : 'light';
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
  const fillPageHeight = shouldFillMushafHeight(listWidth, listHeight);

  const readerTheme = paletteMode;
  const pageBackground = resolveMushafSurface(
    palette,
    paletteMode,
    mushafContrastValue,
  );

  useEffect(() => {
    onVisiblePageChangeRef.current = onVisiblePageChange;
  }, [onVisiblePageChange]);

  useEffect(() => {
    prefetchAdjacentPages(layout, currentPage, effectiveTotalPages);
  }, [currentPage, effectiveTotalPages, layout]);

  const pages = useMemo(
    () => Array.from({ length: effectiveTotalPages }, (...[, i]) => i + 1),
    [effectiveTotalPages],
  );

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const onViewableItemsChanged = useRef(
    (info: {
      viewableItems: ViewToken<number>[];
      changed: ViewToken<number>[];
    }) => {
      const page = resolvePrimaryVisiblePage(info.viewableItems);
      if (page === null || page === visiblePageRef.current) return;
      visiblePageRef.current = page;
      onVisiblePageChangeRef.current(page);
    },
  ).current;

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    if (currentPage === visiblePageRef.current) return;
    visiblePageRef.current = currentPage;
    listRef.current
      ?.scrollToIndex({
        index: currentPage - 1,
        animated: false,
      })
      .catch(noop);
  }, [currentPage]);

  // initialScrollIndex only applies on mount. After a fold/unfold or any
  // resize changes item height, re-anchor the list to the reading page once
  // FlashList has applied the new size so the reader never jumps away.
  useEffect(() => {
    if (listHeight <= 0 || listWidth <= 0) return;
    const previous = previousListSizeRef.current;
    previousListSizeRef.current = { width: listWidth, height: listHeight };
    if (previous.width === 0 && previous.height === 0) return;
    if (previous.width === listWidth && previous.height === listHeight) return;
    const frame = requestAnimationFrame(() => {
      listRef.current
        ?.scrollToIndex({
          index: currentPageRef.current - 1,
          animated: false,
        })
        .catch(noop);
    });
    return () => cancelAnimationFrame(frame);
  }, [listHeight, listWidth]);

  const handleListLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && Math.abs(width - listWidth) >= 0.5) {
      setListWidth(width);
    }
    if (height > 0 && Math.abs(height - listHeight) >= 0.5) {
      setListHeight(height);
    }
  };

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
      setShowTafseer(true);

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
    [layout, setShowTopMenu],
  );

  return (
    <>
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: pageBackground }]}
        edges={safeAreaEdges}
      >
        <GestureDetector gesture={pageTapGesture}>
          <View style={styles.listContainer} onLayout={handleListLayout}>
            {listHeight > 0 && (
              <FlashList
                ref={listRef}
                data={pages}
                renderItem={({ item }) => (
                  <VerticalPageItem
                    page={item}
                    itemHeight={listHeight}
                    fillHeight={fillPageHeight}
                    layout={layout}
                    readerTheme={readerTheme}
                    pageBackground={pageBackground}
                    highlightedWords={highlightedWords}
                    wordHighlightColor={wordHighlightColor}
                    highlightedVerse={highlightedVerse}
                    verseHighlightColor={verseHighlightColor}
                    numberingSystem={numberingSystemValue}
                    ornamentStyle={ornamentStyleValue}
                    surahNameFont={surahNameFontValue}
                    ahkam={ahkamEnabledValue}
                    fontVariant={fontVariant}
                    viewportKey={`${Math.round(listWidth)}x${Math.round(listHeight)}:${fillPageHeight ? 'fill' : 'ratio'}`}
                    selectedWordId={
                      showTafseer && selectedAya.page === item
                        ? (selectedAya.wordId ?? null)
                        : null
                    }
                    onWordLongPress={(data) => handleWordLongPress(data, item)}
                  />
                )}
                keyExtractor={(item) => item.toString()}
                initialScrollIndex={currentPage - 1}
                drawDistance={listHeight * 4}
                extraData={`${listWidth}-${listHeight}-${fillPageHeight ? 'fill' : 'ratio'}-${layout}-${readerTheme}-${pageBackground}-${highlightedVerse?.surah ?? ''}:${highlightedVerse?.verse ?? ''}-${activeAudioWord?.position ?? ''}-${highlightedWords?.[0]?.id ?? ''}-${wordHighlightColor}-${verseHighlightColor}-${numberingSystemValue}-${ornamentStyleValue}-${surahNameFontValue}-${ahkamEnabledValue}-${fontVariant ?? ''}-${showTafseer ? `${selectedAya.page ?? ''}:${selectedAya.wordId ?? ''}` : ''}`}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </GestureDetector>
      </SafeAreaView>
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

function VerticalPageItem({
  page,
  itemHeight,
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
  selectedWordId,
  onWordLongPress,
}: {
  page: number;
  itemHeight: number;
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
  selectedWordId: number | null;
  onWordLongPress: (data: WordClickedData) => void;
}) {
  const { containerRef, webWordPressProps } =
    useWebWordLongPress(onWordLongPress);

  return (
    <View
      ref={containerRef}
      style={[styles.itemContainer, { height: itemHeight }]}
    >
      <MushafTextScaler fillHeight={fillHeight}>
        <OpenQuranViewRN
          key={viewportKey}
          selectedWordId={selectedWordId}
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
          onWordLongPress={onWordLongPress}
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
  itemContainer: {
    width: '100%',
    overflow: 'hidden',
    ...layoutDirectionStyle('ltr'),
  },
});
