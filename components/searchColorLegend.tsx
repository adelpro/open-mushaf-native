import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useColors } from '@/hooks';

import { Tag } from './Tag';

/**
 * Informational strip component describing the color-coded matching algorithms utilized
 * inside the search query responses. Provides graphical correlation for Exact vs Fuzzy hits.
 *
 * @returns A statically built instructional horizontal legend mapping.
 */
export function SearchColorLegend() {
  const { directColor, relatedColor, fuzzyColor } = useColors();

  const items = [
    { color: directColor, label: 'مطابق' }, // Exact match
    { color: relatedColor, label: 'صرفيّ (جذر/صيغة)' }, // Root or lemma match
    { color: fuzzyColor, label: 'تقريبي' }, // Fuzzy/approximate match
  ];

  return (
    <View style={styles.container}>
      {items.map((item) => (
        <Tag
          key={item.label}
          label={item.label}
          tone="quiet"
          size="sm"
          leading={
            <View style={[styles.swatch, { backgroundColor: item.color }]} />
          }
          style={styles.item}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
  },
  item: {
    paddingHorizontal: 0,
    borderWidth: 0,
    gap: 5,
  },
  swatch: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
});
