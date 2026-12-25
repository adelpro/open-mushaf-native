import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CheckCircleIcon, CheckIcon } from '@/components/icons';
import {
  getMushafEdition,
  MUSHAF_EDITIONS,
  type MushafEditionId,
  type SelectedMushafRiwaya,
} from '@/constants/riwayas';
import { useColors } from '@/hooks';

import { ThemedText } from './ThemedText';

interface Props {
  value: SelectedMushafRiwaya | undefined;
  onChange: (id: MushafEditionId) => void;
  variant?: 'list' | 'grid';
}

/**
 * Selector for the 9 RN-bundled Mushaf editions in `open-quran-view`.
 */
export function RiwayaSelector({ value, onChange, variant = 'list' }: Props) {
  const { primaryColor, textColor, iconColor, hairlineColor } = useColors();
  const activeEdition = getMushafEdition(value);

  if (variant === 'grid') {
    return (
      <View style={styles.grid} accessibilityRole="radiogroup">
        {MUSHAF_EDITIONS.map((edition) => {
          const selected = activeEdition.id === edition.id;
          return (
            <Pressable
              key={edition.id}
              onPress={() => onChange(edition.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${edition.title} - ${edition.tariq} - ${edition.subtitle}`}
              style={({ pressed }) => [
                styles.card,
                {
                  borderColor: selected ? primaryColor : hairlineColor,
                  backgroundColor: selected
                    ? primaryColor + '14'
                    : 'transparent',
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <ThemedText
                  numberOfLines={1}
                  style={[
                    styles.cardTitle,
                    { color: selected ? primaryColor : textColor },
                  ]}
                >
                  {edition.title}
                </ThemedText>
                {selected ? (
                  <CheckCircleIcon
                    size={16}
                    weight="fill"
                    color={primaryColor}
                  />
                ) : null}
              </View>
              <ThemedText
                numberOfLines={2}
                style={[styles.cardSubtitle, { color: iconColor }]}
              >
                {`${edition.tariq} · ${edition.subtitle}`}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {MUSHAF_EDITIONS.map((edition, index) => {
        const selected = activeEdition.id === edition.id;
        const isLast = index === MUSHAF_EDITIONS.length - 1;
        return (
          <Pressable
            key={edition.id}
            onPress={() => onChange(edition.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`${edition.title} - ${edition.tariq} - ${edition.subtitle}`}
            style={({ pressed }) => [
              styles.listRow,
              !isLast && {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: hairlineColor,
              },
              { opacity: pressed ? 0.72 : 1 },
            ]}
          >
            <View style={styles.listMeta}>
              <ThemedText
                style={[
                  styles.listTitle,
                  { color: selected ? primaryColor : textColor },
                ]}
              >
                {edition.title}
              </ThemedText>
              <ThemedText style={[styles.listSubtitle, { color: iconColor }]}>
                {`${edition.tariq} · ${edition.subtitle}`}
              </ThemedText>
            </View>
            {selected ? (
              <CheckIcon size={18} weight="bold" color={primaryColor} />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
  },
  listRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
  },
  listMeta: {
    flex: 1,
    gap: 2,
  },
  listTitle: {
    fontSize: 15,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    includeFontPadding: false,
  },
  listSubtitle: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
    includeFontPadding: false,
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  card: {
    width: '48%',
    flexGrow: 1,
    minHeight: 62,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
    gap: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  cardSubtitle: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    includeFontPadding: false,
  },
});
