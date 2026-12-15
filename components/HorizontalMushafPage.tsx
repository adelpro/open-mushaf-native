import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Platform,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';

import { useAudioPlayer } from 'expo-audio';
import { useAtomValue, useSetAtom } from 'jotai/react';
import { type WordClickedData } from 'open-quran-view/core';
import { getAyahWordPosition, OpenQuranViewRN } from 'open-quran-view/view/rn';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PAN_GESTURE_CONFIG } from '@/constants';
import { READING_THEMES } from '@/constants/readingThemes';
import {
  useAudioHighlightedWords,
  useColors,
  useCurrentPage,
  usePageTapHandler,
  usePanGestureHandler,
  useQuranMetadata,
} from '@/hooks';
import {
  audioActiveAyah,
  audioActiveWord,
  audioAyahHighlightEnabled,
  audioPlayerVisible,
  flipSound,
  mushafAhkamEnabled,
  mushafContrast,
  mushafFontVariantByLayout,
  mushafNumberingSystem,
  mushafOrnamentStyle,
  mushafRiwaya,
  mushafSurahNameFont,
  panGestureSensitivity,
  readingTheme,
  topMenuState,
} from '@/jotai/atoms';
import {
  getPageSizingProps,
  prefetchAdjacentPages,
  resolveMushafLayout,
} from '@/utils/mushafLayout';
import { markWordLongPress } from '@/utils/readerGestures';
import {
  getSpreadPages,
  isTwoPageSpread,
  stepSpreadPage,
} from '@/utils/spreadLayout';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';

import { MushafTextScaler } from './MushafTextScaler';
import { TafseerPopup } from './TafseerPopup';

const audioSource = require('@/assets/sounds/page-flip-sound.mp3');

interface Props {
  handleSetPage: (page: number) => void;
  topOffset: number;
  onEndOfMushafForward?: () => void;
}

interface SpreadSlot {
  key: string;
  pages: [number] | [number, number];
  isActive: boolean;
}

function buildSpreadSlots(
  currentPage: number,
  spreadMode: boolean,
  totalPages: number,
): SpreadSlot[] {
  const candidates = [
    {
      page: stepSpreadPage(currentPage, -1, spreadMode, totalPages),
      isActive: false,
    },
    { page: currentPage, isActive: true },
    {
      page: stepSpreadPage(currentPage, 1, spreadMode, totalPages),
      isActive: false,
    },
  ];

  const byKey = new Map<string, SpreadSlot>();
  for (const item of candidates) {
    const pages: [number] | [number, number] = spreadMode
      ? getSpreadPages(item.page, totalPages)
      : [item.page];
    const key = pages.join('-');
    const existing = byKey.get(key);
    if (!existing || item.isActive) {
      byKey.set(key, { key, pages, isActive: item.isActive });
    }
  }

  return Array.from(byKey.values());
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
  const readingThemeValue = useAtomValue(readingTheme);
  const panGestureSensitivityValue = useAtomValue(panGestureSensitivity);
  const themeConfig =
    READING_THEMES[readingThemeValue] || READING_THEMES.default;

  const colorScheme = useColorScheme();
  const { appTheme, ivoryColor } = useColors();
  const { width, height } = useWindowDimensions();
  const { currentPage } = useCurrentPage();
  const { surahData, specsData } = useQuranMetadata();
  const totalPages = specsData?.defaultNumberOfPages || 604;

  const [showTafseer, setShowTafseer] = useState(false);
  const [selectedAya, setSelectedAya] = useState<{
    surah: number;
    aya: number;
    wordText?: string;
    wordPosition?: number | null;
    charType?: string;
  }>({ surah: 1, aya: 1 });
  const tapSeqRef = useRef(0);

  const activeAudioAyah = useAtomValue(audioActiveAyah);
  const activeAudioWord = useAtomValue(audioActiveWord);
  const isAudioVisible = useAtomValue(audioPlayerVisible);
  const ayahHighlightEnabled = useAtomValue(audioAyahHighlightEnabled);
  const setShowTopMenu = useSetAtom(topMenuState);
  const highlightedVerse = useMemo(
    () =>
      ayahHighlightEnabled && isAudioVisible && activeAudioAyah
        ? { surah: activeAudioAyah.surah, verse: activeAudioAyah.aya }
        : null,
    [activeAudioAyah, ayahHighlightEnabled, isAudioVisible],
  );
  const layout = resolveMushafLayout(mushafRiwayaValue);
  const fontVariant = fontVariantByLayout[layout];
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

  const spreadMode = isTwoPageSpread(width, height);

  const spreadSlots = useMemo(
    () => buildSpreadSlots(currentPage, spreadMode, totalPages),
    [currentPage, spreadMode, totalPages],
  );

  useEffect(() => {
    prefetchAdjacentPages(layout, currentPage, totalPages);
  }, [currentPage, layout, totalPages]);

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

  const handlePageChange = useCallback(
    (delta: number) => {
      const atEndOfMushaf = spreadMode
        ? getSpreadPages(currentPage, totalPages).includes(totalPages)
        : currentPage >= totalPages;
      if (delta > 0 && atEndOfMushaf) {
        onEndOfMushafForward?.();
        return;
      }

      const nextPage = stepSpreadPage(
        currentPage,
        delta,
        spreadMode,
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
      handleSetPage,
      isFlipSoundEnabled,
      onEndOfMushafForward,
      player,
      spreadMode,
      surahData,
      totalPages,
    ],
  );

  const { translateX, panGestureHandler } = usePanGestureHandler(
    handlePageChange,
    panGestureSensitivityValue,
  );

  // Tap and pan live in one RNGH composition (T24): a JS Pressable above the
  // detector never receives the touch, so the tap gesture toggles the menu.
  const handlePageTap = usePageTapHandler();
  const pageTapGesture = useMemo(
    () =>
      Gesture.Tap().onEnd((_event, success) => {
        if (success) runOnJS(handlePageTap)();
      }),
    [handlePageTap],
  );
  const readerGesture = useMemo(
    () => Gesture.Exclusive(panGestureHandler, pageTapGesture),
    [panGestureHandler, pageTapGesture],
  );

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

  const readerTheme = colorScheme === 'dark' ? 'dark' : 'light';
  const darkRgb = appTheme === 'minimal' ? '26, 26, 46' : '26, 26, 26';
  const pageBackground =
    colorScheme === 'dark'
      ? `rgba(${darkRgb}, ${1 - mushafContrastValue})`
      : themeConfig.backgroundColor || ivoryColor;
  const spineColor =
    colorScheme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)';

  return (
    <>
      <GestureDetector gesture={readerGesture}>
        <Animated.View
          style={[
            styles.readerContainer,
            { backgroundColor: pageBackground },
            animatedStyle,
          ]}
        >
          <SafeAreaView
            style={styles.safeArea}
            edges={topOffset > 0 ? ['top'] : []}
          >
            <View style={styles.deckContainer}>
              {spreadSlots.map((slot) => {
                const rightPage = slot.pages[0];
                const leftPage =
                  slot.pages.length === 2 ? slot.pages[1] : undefined;

                return (
                  <View
                    key={slot.key}
                    pointerEvents={slot.isActive ? 'auto' : 'none'}
                    importantForAccessibility={
                      slot.isActive ? 'yes' : 'no-hide-descendants'
                    }
                    accessibilityElementsHidden={!slot.isActive}
                    style={[
                      styles.spreadLayer,
                      slot.isActive ? styles.activeLayer : styles.hiddenLayer,
                    ]}
                  >
                    {spreadMode && leftPage !== undefined ? (
                      <View style={styles.spreadRow}>
                        <View style={styles.spreadPane}>
                          <MushafTextScaler>
                            <OpenQuranViewRN
                              page={leftPage}
                              mushafLayout={layout}
                              theme={readerTheme}
                              backgroundColor={pageBackground}
                              fit="height"
                              highlightedWords={highlightedWords}
                              wordHighlightColor={wordHighlightColor}
                              highlightedVerse={highlightedVerse}
                              verseHighlightColor={verseHighlightColor}
                              numberingSystem={numberingSystemValue}
                              ornamentStyle={ornamentStyleValue}
                              surahNameFont={surahNameFontValue}
                              ahkam={ahkamEnabledValue}
                              fontVariant={fontVariant}
                              {...getPageSizingProps(leftPage)}
                              onWordLongPress={handleWordLongPress}
                            />
                          </MushafTextScaler>
                        </View>
                        <View
                          style={[
                            styles.spineDivider,
                            { backgroundColor: spineColor },
                          ]}
                        />
                        <View style={styles.spreadPane}>
                          <MushafTextScaler>
                            <OpenQuranViewRN
                              page={rightPage}
                              mushafLayout={layout}
                              theme={readerTheme}
                              backgroundColor={pageBackground}
                              fit="height"
                              highlightedWords={highlightedWords}
                              wordHighlightColor={wordHighlightColor}
                              highlightedVerse={highlightedVerse}
                              verseHighlightColor={verseHighlightColor}
                              numberingSystem={numberingSystemValue}
                              ornamentStyle={ornamentStyleValue}
                              surahNameFont={surahNameFontValue}
                              ahkam={ahkamEnabledValue}
                              fontVariant={fontVariant}
                              {...getPageSizingProps(rightPage)}
                              onWordLongPress={handleWordLongPress}
                            />
                          </MushafTextScaler>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.singlePane}>
                        <MushafTextScaler>
                          <OpenQuranViewRN
                            page={rightPage}
                            mushafLayout={layout}
                            theme={readerTheme}
                            backgroundColor={pageBackground}
                            fit="height"
                            highlightedWords={highlightedWords}
                            wordHighlightColor={wordHighlightColor}
                            highlightedVerse={highlightedVerse}
                            verseHighlightColor={verseHighlightColor}
                            numberingSystem={numberingSystemValue}
                            ornamentStyle={ornamentStyleValue}
                            surahNameFont={surahNameFontValue}
                            ahkam={ahkamEnabledValue}
                            fontVariant={fontVariant}
                            {...getPageSizingProps(rightPage)}
                            onWordLongPress={handleWordLongPress}
                          />
                        </MushafTextScaler>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </SafeAreaView>
        </Animated.View>
      </GestureDetector>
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
  hiddenLayer: {
    opacity: 0,
    zIndex: 1,
  },
  singlePane: {
    flex: 1,
    width: '100%',
    direction: 'ltr',
  },
  spreadRow: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    direction: 'ltr',
  },
  spreadPane: {
    flex: 1,
    height: '100%',
  },
  spineDivider: {
    width: 1,
    height: '100%',
  },
});
