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
import { useAtomValue } from 'jotai/react';
import { type MushafLayout, type WordClickedData } from 'open-quran-view/core';
import { getAyahWordPosition, OpenQuranViewRN } from 'open-quran-view/view/rn';
import { SafeAreaView } from 'react-native-safe-area-context';

import { READING_THEMES } from '@/constants/readingThemes';
import { useColors } from '@/hooks';
import {
  audioActiveAyah,
  audioPlayerVisible,
  mushafContrast,
  mushafRiwaya,
  readingTheme,
} from '@/jotai/atoms';
import {
  getPageSizingProps,
  prefetchAdjacentPages,
  resolveMushafLayout,
} from '@/utils/mushafLayout';
import { resolvePrimaryVisiblePage } from '@/utils/verticalReading';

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
  const mushafContrastValue = useAtomValue(mushafContrast);
  const readingThemeValue = useAtomValue(readingTheme);
  const themeConfig =
    READING_THEMES[readingThemeValue] || READING_THEMES.default;
  const colorScheme = useColorScheme();
  const { appTheme, ivoryColor } = useColors();
  const activeAudioAyah = useAtomValue(audioActiveAyah);
  const isAudioVisible = useAtomValue(audioPlayerVisible);
  const highlightedVerse = useMemo(
    () =>
      isAudioVisible && activeAudioAyah
        ? { surah: activeAudioAyah.surah, verse: activeAudioAyah.aya }
        : null,
    [activeAudioAyah, isAudioVisible],
  );
  const verseHighlightColor =
    appTheme === 'minimal'
      ? colorScheme === 'dark'
        ? 'rgba(148, 163, 184, 0.28)'
        : 'rgba(37, 49, 61, 0.14)'
      : colorScheme === 'dark'
        ? 'rgba(98, 164, 155, 0.28)'
        : 'rgba(30, 82, 67, 0.16)';

  const layout = resolveMushafLayout(mushafRiwayaValue);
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

  const handleWordPress = useCallback(
    (data: WordClickedData) => {
      if (!data.surahNumber || !data.ayahNumber) return;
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
    [layout],
  );

  return (
    <>
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: pageBackground }]}
        edges={isTemporaryNavigation ? [] : ['top']}
      >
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
                  highlightedVerse={highlightedVerse}
                  verseHighlightColor={verseHighlightColor}
                  onWordPress={handleWordPress}
                />
              )}
              keyExtractor={(item) => item.toString()}
              initialScrollIndex={currentPage - 1}
              drawDistance={listHeight * 4}
              extraData={`${listHeight}-${layout}-${readerTheme}-${pageBackground}-${highlightedVerse?.surah ?? ''}:${highlightedVerse?.verse ?? ''}-${verseHighlightColor}`}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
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
  highlightedVerse,
  verseHighlightColor,
  onWordPress,
}: {
  page: number;
  itemHeight: number;
  layout: MushafLayout;
  readerTheme: 'light' | 'dark';
  pageBackground: string;
  highlightedVerse: { surah: number; verse: number } | null;
  verseHighlightColor: string;
  onWordPress: (data: WordClickedData) => void;
}) {
  return (
    <View style={[styles.itemContainer, { height: itemHeight }]}>
      <OpenQuranViewRN
        page={page}
        mushafLayout={layout}
        theme={readerTheme}
        backgroundColor={pageBackground}
        fit="height"
        highlightedVerse={highlightedVerse}
        verseHighlightColor={verseHighlightColor}
        {...getPageSizingProps(page)}
        onWordPress={onWordPress}
      />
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
