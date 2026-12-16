import React, { useCallback, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';

import { useAtomValue } from 'jotai/react';

import { mushafTextScale } from '@/jotai/atoms';
import {
  clampMushafTextScale,
  MUSHAF_PAGE_RATIO,
  MUSHAF_VERTICAL_PADDING,
} from '@/utils/mushafScale';

interface MushafTextScalerProps {
  children: React.ReactNode;
  ratio?: number;
  verticalPadding?: number;
  /** Page fills the pane (tall phone portrait) instead of the printed 0.7 box. */
  fillHeight?: boolean;
}

/**
 * Clipped scale wrapper for a rendered mushaf page (T26).
 *
 * The outer container keeps the exact layout geometry (no FlashList jumps);
 * only the page inside is scaled about its centre. open-quran-view lays out a
 * fixed number of lines per page, so scaling preserves the per-line layout
 * instead of reflowing words. The requested scale is clamped per pane with the
 * printed 0.7 page ratio and 0.05 vertical padding so height-limited panes
 * (spread / landscape / folded windows) never clip the first or last line.
 */
export function MushafTextScaler({
  children,
  ratio = MUSHAF_PAGE_RATIO,
  verticalPadding = MUSHAF_VERTICAL_PADDING,
  fillHeight = false,
}: MushafTextScalerProps) {
  const requestedScale = useAtomValue(mushafTextScale);
  const [paneSize, setPaneSize] = useState({ width: 0, height: 0 });

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setPaneSize((previous) => {
      if (
        Math.abs(previous.width - width) < 0.5 &&
        Math.abs(previous.height - height) < 0.5
      ) {
        return previous;
      }
      return { width, height };
    });
  }, []);

  const scale = clampMushafTextScale(
    requestedScale,
    paneSize.width,
    paneSize.height,
    fillHeight ? false : ratio,
    verticalPadding,
  );

  return (
    <View style={styles.clip} onLayout={handleLayout}>
      <View style={[styles.inner, { transform: [{ scale }] }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    flex: 1,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    width: '100%',
    height: '100%',
  },
});
