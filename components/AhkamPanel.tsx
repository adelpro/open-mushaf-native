import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useAtom, useAtomValue } from 'jotai/react';
import { getAhkamClassesForLayout } from 'open-quran-view/core';

import { XIcon } from '@/components/icons';
import { useAppColorScheme, useColors } from '@/hooks';
import {
  ahkamPanelVisible,
  mushafAhkamEnabled,
  mushafRiwaya,
} from '@/jotai/atoms';
import { getAhkamAvailability } from '@/utils/ahkamCapability';
import { resolveMushafLayout } from '@/utils/mushafLayout';

import { Tag } from './Tag';
import { ThemedView } from './ThemedView';

/**
 * Read-only, dismissible single-row legend bar showing the active layout's
 * ahkam color classes sourced directly from `open-quran-view`.
 *
 * Swatch dots preserve the exact hex painted on Mushaf letters and add a
 * neutral 1px ring so lower-contrast hues remain distinct across all paper
 * stocks, dark mode, and high-contrast overlays.
 */
export function AhkamPanel() {
  const [visible, setVisible] = useAtom(ahkamPanelVisible);
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const ahkamEnabled = useAtomValue(mushafAhkamEnabled);
  const isDark = useAppColorScheme() === 'dark';
  const { cardColor, hairlineColor, iconColor } = useColors();

  const layout = resolveMushafLayout(mushafRiwayaValue);
  const availability = getAhkamAvailability(layout, ahkamEnabled);

  const classes = useMemo(
    () =>
      availability === 'available' ? getAhkamClassesForLayout(layout) : [],
    [availability, layout],
  );

  if (!visible || classes.length === 0) return null;

  const swatchBorderColor = isDark
    ? 'rgba(255, 255, 255, 0.28)'
    : 'rgba(0, 0, 0, 0.16)';

  return (
    <ThemedView
      style={[
        styles.container,
        {
          backgroundColor: cardColor,
          borderTopColor: hairlineColor,
        },
      ]}
      accessibilityLabel="دليل ألوان أحكام التجويد"
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        {classes.map((item) => (
          <Tag
            key={item.id}
            label={item.ar}
            tone="quiet"
            size="sm"
            accessibilityLabel={item.ar}
            leading={
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: item.color,
                    borderColor: swatchBorderColor,
                  },
                ]}
              />
            }
            style={styles.chip}
          />
        ))}
      </ScrollView>

      <View
        pointerEvents="none"
        style={[styles.divider, { backgroundColor: hairlineColor }]}
      />

      <Pressable
        onPress={() => setVisible(false)}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel="إغلاق دليل الأحكام"
        style={({ pressed }) => [
          styles.closeBtn,
          { opacity: pressed ? 0.6 : 1 },
        ]}
      >
        <XIcon size={16} color={iconColor} />
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 8,
    gap: 6,
  },
  scroll: {
    flex: 1,
    minWidth: 0,
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 4,
  },
  chip: {
    paddingHorizontal: 0,
    borderWidth: 0,
    gap: 5,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 18,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
