import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useAtomValue } from 'jotai/react';

import { mushafTextScale } from '@/jotai/atoms';

/**
 * Clipped scale wrapper for a rendered mushaf page (T26).
 *
 * The outer container keeps the exact layout geometry (no FlashList jumps);
 * only the page inside is scaled about its centre. open-quran-view lays out a
 * fixed number of lines per page, so scaling preserves the per-line layout
 * instead of reflowing words. Safe upper bound with `verticalPadding: 0.05`
 * is 1 / (1 - 2 * 0.05) ≈ 1.11 before the first/last line touches the edge.
 */
export function MushafTextScaler({ children }: { children: React.ReactNode }) {
  const scale = useAtomValue(mushafTextScale);

  return (
    <View style={styles.clip}>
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
