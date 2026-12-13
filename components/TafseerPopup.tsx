import React, { Suspense, useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import BottomSheet, {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import {
  runOnJS,
  useAnimatedReaction,
  useSharedValue,
} from 'react-native-reanimated';

import { useColors } from '@/hooks';

import { Tafseer } from './Tafseer';
import { ThemedView } from './ThemedView';

type Props = {
  /** Trigger declaring if the popup is visibly snapped open. */
  show: boolean;
  /** Modifier hook for flipping the `show` boolean. */
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  /** Focus Aya ID. */
  aya: number;
  /** Focus Surah ID. */
  surah: number;
  /** Tapped Arabic word text (when opened from word tap). */
  wordText?: string;
  /** Verse-relative 1-based word position. */
  wordPosition?: number | null;
  /** Token charType from OpenQuranViewRN ('word' | 'end'). */
  charType?: string;
};

/**
 * Bottom sheet drawer wrapping `<Tafseer />` via `@gorhom/bottom-sheet`.
 */
export function TafseerPopup({
  show,
  setShow,
  aya,
  surah,
  wordText,
  wordPosition,
  charType,
}: Props) {
  const { tintColor, backgroundColor } = useColors();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [opacity, setOpacity] = useState(1);
  const animatedPosition = useSharedValue(0);

  useAnimatedReaction(
    () => animatedPosition.value,
    (currentValue) => {
      const isResizing = currentValue % 1 !== 0;
      runOnJS(setOpacity)(isResizing ? 0.85 : 1);
    },
  );

  const snapPoints = useMemo(() => ['45%', '75%', '92%'], []);

  const handleSheetChange = useCallback(
    (index: number) => {
      if (index === -1) setShow(false);
    },
    [setShow],
  );

  const handleRequestClose = useCallback(() => {
    bottomSheetRef.current?.close();
    setShow(false);
  }, [setShow]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.55}
        onPress={() => bottomSheetRef.current?.close()}
      />
    ),
    [],
  );

  const renderHandle = useCallback(
    () => (
      <ThemedView style={styles.resizer}>
        <ThemedView
          style={[styles.resizerIcon, { backgroundColor: tintColor + '66' }]}
        />
      </ThemedView>
    ),
    [tintColor],
  );

  if (!show) return null;

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={1}
      snapPoints={snapPoints}
      onChange={handleSheetChange}
      backdropComponent={renderBackdrop}
      handleComponent={renderHandle}
      enablePanDownToClose
      backgroundStyle={{ backgroundColor }}
      animatedPosition={animatedPosition}
      activeOffsetY={[-1, 1]}
    >
      <BottomSheetScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Suspense
          fallback={<ActivityIndicator size="large" color={tintColor} />}
        >
          <Tafseer
            aya={aya}
            surah={surah}
            wordText={wordText}
            wordPosition={wordPosition}
            charType={charType}
            opacity={opacity}
            onRequestClose={handleRequestClose}
          />
        </Suspense>
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: 8,
    paddingBottom: 24,
  },
  resizer: {
    alignSelf: 'center',
    paddingVertical: 10,
    backgroundColor: 'transparent',
  },
  resizerIcon: {
    width: 48,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
  },
});
