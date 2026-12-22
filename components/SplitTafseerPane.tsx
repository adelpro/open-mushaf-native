import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useColors } from '@/hooks';
import { layoutDirectionStyle } from '@/utils/layoutDirection';

import { Tafseer } from './Tafseer';
import { Tag } from './Tag';
import { ThemedText } from './ThemedText';

export interface SplitTafseerSelectedAya {
  surah: number;
  aya: number;
  wordText?: string;
  wordPosition?: number | null;
  charType?: string;
}

interface SplitTafseerPaneProps {
  currentPage: number;
  selectedAya: SplitTafseerSelectedAya;
}

/**
 * Right-hand companion Tafseer pane rendered alongside a single Mushaf page
 * when `bookViewMode === 'tafseer'` on wide/landscape displays.
 */
export function SplitTafseerPane({
  currentPage,
  selectedAya,
}: SplitTafseerPaneProps) {
  const { backgroundColor, hairlineColor, iconColor, textColor } = useColors();

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View
        style={[
          styles.header,
          { borderBottomColor: hairlineColor, backgroundColor },
        ]}
      >
        <View style={styles.headerTextRow}>
          <ThemedText style={[styles.headerTitle, { color: textColor }]}>
            التفسير المصاحب
          </ThemedText>
          <Tag label={`صفحة ${currentPage}`} tone="quiet" size="sm" />
        </View>
        <ThemedText style={[styles.headerHint, { color: iconColor }]}>
          اضغط مطوّلًا على كلمة في الصفحة لتفسيرها
        </ThemedText>
      </View>

      <ScrollView
        style={styles.bodyScroll}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        <Tafseer
          surah={selectedAya.surah}
          aya={selectedAya.aya}
          wordText={selectedAya.wordText}
          wordPosition={selectedAya.wordPosition}
          charType={selectedAya.charType}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    ...layoutDirectionStyle('rtl'),
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  headerTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  headerHint: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
  bodyScroll: {
    flex: 1,
  },
  bodyContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 28,
  },
});
