import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  LayoutChangeEvent,
  StyleSheet,
  useColorScheme,
  View,
} from 'react-native';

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
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { READING_THEMES } from '@/constants/readingThemes';
import {
  useAudioHighlightedWords,
  useColors,
  usePageTapHandler,
} from '@/hooks';
import {
  audioActiveAyah,
  audioActiveWord,
  audioAyahHighlightEnabled,
  audioPlayerVisible,
  mushafAhkamEnabled,
  mushafContrast,
  mushafFontVariantByLayout,
  mushafNumberingSystem,
  mushafOrnamentStyle,
  mushafRiwaya,
  mushafSurahNameFont,
  readingTheme,
  topMenuState,
} from '@/jotai/atoms';
import {
  getPageSizingProps,
  prefetchAdjacentPages,
  resolveMushafLayout,
} from '@/utils/mushafLayout';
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
  backgroundColor,
  onVisiblePageChange,
}: Props) {
  const listRef = useRef<FlashListRef<number>>(null);
  const visiblePageRef = useRef(currentPage);
  const onVisiblePageChangeRef = useRef<(page: number) => void>(noop);
  const [listHeight, setListHeight] = useState(0);
  const [showTafseer, setShowTafseer] = useState(false);
  const [selectedAya, setSelectedAya] = useState<{
    surah: number;
    aya: number;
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
  const readingThemeValue = useAtomValue(readingTheme);
  const themeConfig =
    READING_THEMES[readingThemeValue] || READING_THEMES.default;
  const colorScheme = useColorScheme();
  const { appTheme, ivoryColor } = useColors();
  const activeAudioAyah = useAtomValue(audioActiveAyah);
  const activeAudioWord = useAtomValue(audioActiveWord);
  const isAudioVisible = useAtomValue(audioPlayerVisible);
  const ayahHighlightEnabled = useAtomValue(audioAyahHighlightEnabled);
  const setShowTopMenu = useSetAtom(topMenuState);
  const handlePageTap = usePageTapHandler();
  const pageTapGesture = useMemo(
    () =>
      Gesture.Tap()
        .runOnJS(true)
        .onEnd((_event, success) => {
          if (success) handlePageTap();
        }),
    [handlePageTap],
  );
  const layout = resolveMushafLayout(mushafRiwayaValue);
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
  const wordHighlightColor =
    appTheme === 'minimal'
      ? colorScheme === 'dark'
        ? 'rgba(96, 165, 250, 0.36)'
        : 'rgba(59, 130, 246, 0.28)'
      : colorScheme === 'dark'
        ? 'rgba(234, 179, 8, 0.42)'
        : 'rgba(217, 160, 42, 0.44)';
  const verseHighlightColor =
    appTheme === 'minimal'
      ? colorScheme === 'dark'
        ? 'rgba(148, 163, 184, 0.16)'
        : 'rgba(37, 49, 61, 0.08)'
      : colorScheme === 'dark'
        ? 'rgba(98, 164, 155, 0.18)'
        : 'rgba(30, 82, 67, 0.12)';

  const effectiveTotalPages = totalPages || 604;

  const readerTheme = colorScheme === 'dark' ? 'dark' : 'light';
  const darkRgb = appTheme === 'minimal' ? '26, 26, 46' : '26, 26, 26';
  const pageBackground =
    colorScheme === 'dark'
      ? `rgba(${darkRgb}, ${1 - mushafContrastValue})`
      : themeConfig.backgroundColor || backgroundColor || ivoryColor;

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
    if (currentPage === visiblePageRef.current) return;
    visiblePageRef.current = currentPage;
    listRef.current
      ?.scrollToIndex({
        index: currentPage - 1,
        animated: false,
      })
      .catch(noop);
  }, [currentPage]);

  const handleListLayout = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    if (height > 0 && height !== listHeight) {
      setListHeight(height);
    }
  };

  const handleWordLongPress = useCallback(
    (data: WordClickedData) => {
      if (!data.surahNumber || !data.ayahNumber) return;
      markWordLongPress();
      triggerSelectionHaptic();
      setShowTopMenu(false);
      const tapId = ++tapSeqRef.current;
      setSelectedAya({
        surah: data.surahNumber,
        aya: data.ayahNumber,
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
        edges={isTemporaryNavigation ? [] : ['top']}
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
                    onWordLongPress={handleWordLongPress}
                  />
                )}
                keyExtractor={(item) => item.toString()}
                initialScrollIndex={currentPage - 1}
                drawDistance={listHeight * 4}
                extraData={`${listHeight}-${layout}-${readerTheme}-${pageBackground}-${highlightedVerse?.surah ?? ''}:${highlightedVerse?.verse ?? ''}-${activeAudioWord?.position ?? ''}-${highlightedWords?.[0]?.id ?? ''}-${wordHighlightColor}-${verseHighlightColor}-${numberingSystemValue}-${ornamentStyleValue}-${surahNameFontValue}-${ahkamEnabledValue}-${fontVariant ?? ''}`}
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
  onWordLongPress,
}: {
  page: number;
  itemHeight: number;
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
  onWordLongPress: (data: WordClickedData) => void;
}) {
  return (
    <View style={[styles.itemContainer, { height: itemHeight }]}>
      <MushafTextScaler>
        <OpenQuranViewRN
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
          {...getPageSizingProps(page)}
          onWordLongPress={onWordLongPress}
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
    direction: 'ltr',
  },
});
