import { useCallback, useEffect, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

export interface SegmentLayout {
  x: number;
  width: number;
}

const INDICATOR_INSET = 2;
const SLIDE_DURATION_MS = 220;
const SLIDE_EASING = Easing.out(Easing.cubic);

/**
 * Measures equal-width segment options and drives one shared sliding
 * indicator between them. Measuring physical x/width from onLayout keeps the
 * indicator aligned in both RTL and LTR layouts.
 *
 * Adapted from the Open UI period-switch picker (Snippets 082) and tactile
 * category pills (Snippets 053): one moving anchor, a short ease-out slide,
 * and no travel when the user prefers reduced motion.
 */
export function useSegmentedIndicator(selectedIndex: number) {
  const reduceMotion = useReducedMotion() ?? false;
  const [layouts, setLayouts] = useState<Record<number, SegmentLayout>>({});
  const translateX = useSharedValue(0);
  const segmentWidth = useSharedValue(0);
  const indicatorOpacity = useSharedValue(0);

  const onSegmentLayout = useCallback(
    (index: number, event: LayoutChangeEvent) => {
      const { x, width } = event.nativeEvent.layout;
      setLayouts((prev) => {
        const current = prev[index];
        if (
          current &&
          Math.abs(current.x - x) < 0.5 &&
          Math.abs(current.width - width) < 0.5
        ) {
          return prev;
        }
        return { ...prev, [index]: { x, width } };
      });
    },
    [],
  );

  useEffect(() => {
    const layout = layouts[selectedIndex];
    if (!layout || layout.width <= 0) {
      indicatorOpacity.value = withTiming(0, {
        duration: reduceMotion ? 0 : 120,
      });
      return;
    }

    const timing = {
      duration: reduceMotion ? 0 : SLIDE_DURATION_MS,
      easing: SLIDE_EASING,
    };
    translateX.value = withTiming(layout.x + INDICATOR_INSET, timing);
    segmentWidth.value = withTiming(
      Math.max(layout.width - INDICATOR_INSET * 2, 0),
      timing,
    );
    indicatorOpacity.value = withTiming(1, {
      duration: reduceMotion ? 0 : 140,
    });
  }, [
    indicatorOpacity,
    layouts,
    reduceMotion,
    segmentWidth,
    selectedIndex,
    translateX,
  ]);

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: indicatorOpacity.value,
    width: segmentWidth.value,
    transform: [{ translateX: translateX.value }],
  }));

  return {
    reduceMotion,
    onSegmentLayout,
    indicatorStyle,
  };
}
