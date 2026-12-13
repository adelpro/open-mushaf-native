import React, { useCallback, useEffect, useState } from 'react';
import {
  Platform,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';

import { useAudioPlayer } from 'expo-audio';
import { useAtomValue } from 'jotai/react';
import { type WordClickedData } from 'open-quran-view/core';
import { OpenQuranViewRN } from 'open-quran-view/view/rn';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PAN_GESTURE_CONFIG } from '@/constants';
import { READING_THEMES } from '@/constants/readingThemes';
import {
  useColors,
  useCurrentPage,
  usePanGestureHandler,
  useQuranMetadata,
} from '@/hooks';
import {
  flipSound,
  mushafContrast,
  mushafRiwaya,
  panGestureSensitivity,
  readingTheme,
} from '@/jotai/atoms';
import {
  getPageSizingProps,
  prefetchAdjacentPages,
  resolveMushafLayout,
} from '@/utils/mushafLayout';
import {
  getSpreadPages,
  isTwoPageSpread,
  stepSpreadPage,
} from '@/utils/spreadLayout';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';

import { TafseerPopup } from './TafseerPopup';

const audioSource = require('@/assets/sounds/page-flip-sound.mp3');

interface Props {
  handleSetPage: (page: number) => void;
  topOffset: number;
}

export function HorizontalMushafPage({ handleSetPage, topOffset }: Props) {
  const player = useAudioPlayer(audioSource);
  const isFlipSoundEnabled = useAtomValue(flipSound);
  const mushafContrastValue = useAtomValue(mushafContrast);
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const readingThemeValue = useAtomValue(readingTheme);
  const panGestureSensitivityValue = useAtomValue(panGestureSensitivity);
  const themeConfig =
    READING_THEMES[readingThemeValue] || READING_THEMES.default;

  const colorScheme = useColorScheme();
  const { ivoryColor } = useColors();
  const { width, height } = useWindowDimensions();
  const { currentPage } = useCurrentPage();
  const { surahData, specsData } = useQuranMetadata();
  const totalPages = specsData?.defaultNumberOfPages || 604;

  const [showTafseer, setShowTafseer] = useState(false);
  const [selectedAya, setSelectedAya] = useState({ surah: 1, aya: 1 });

  const layout = resolveMushafLayout(mushafRiwayaValue);
  const spreadMode = isTwoPageSpread(width, height);
  const spreadPages = spreadMode
    ? getSpreadPages(currentPage, totalPages)
    : [currentPage];

  useEffect(() => {
    prefetchAdjacentPages(layout, currentPage, totalPages);
  }, [currentPage, layout, totalPages]);

  const handleWordPress = useCallback((data: WordClickedData) => {
    if (!data.surahNumber || !data.ayahNumber) return;
    setSelectedAya({ surah: data.surahNumber, aya: data.ayahNumber });
    setShowTafseer(true);
  }, []);

  const handlePageChange = useCallback(
    (delta: number) => {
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
  const pageBackground =
    colorScheme === 'dark'
      ? `rgba(26, 26, 26, ${1 - mushafContrastValue})`
      : themeConfig.backgroundColor || ivoryColor;
  const spineColor =
    colorScheme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)';

  const rightPage = spreadPages[0];
  const leftPage = spreadPages.length === 2 ? spreadPages[1] : undefined;

  return (
    <>
      <GestureDetector gesture={panGestureHandler}>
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
            {spreadMode && leftPage !== undefined ? (
              <View style={styles.spreadRow}>
                <View style={styles.spreadPane}>
                  <OpenQuranViewRN
                    page={leftPage}
                    mushafLayout={layout}
                    theme={readerTheme}
                    backgroundColor={pageBackground}
                    fit="height"
                    {...getPageSizingProps(leftPage)}
                    onWordPress={handleWordPress}
                  />
                </View>
                <View
                  style={[styles.spineDivider, { backgroundColor: spineColor }]}
                />
                <View style={styles.spreadPane}>
                  <OpenQuranViewRN
                    page={rightPage}
                    mushafLayout={layout}
                    theme={readerTheme}
                    backgroundColor={pageBackground}
                    fit="height"
                    {...getPageSizingProps(rightPage)}
                    onWordPress={handleWordPress}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.singlePane}>
                <OpenQuranViewRN
                  page={rightPage}
                  mushafLayout={layout}
                  theme={readerTheme}
                  backgroundColor={pageBackground}
                  fit="height"
                  {...getPageSizingProps(rightPage)}
                  onWordPress={handleWordPress}
                />
              </View>
            )}
          </SafeAreaView>
        </Animated.View>
      </GestureDetector>
      <TafseerPopup
        show={showTafseer}
        setShow={setShowTafseer}
        aya={selectedAya.aya}
        surah={selectedAya.surah}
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
