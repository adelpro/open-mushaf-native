import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CheckCircleIcon } from 'phosphor-react-native';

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
  showUpcomingNote?: boolean;
}

/**
 * Editorial 2x2 selector for the 4 RN-bundled Mushaf editions in `open-quran-view`.
 */
export function RiwayaSelector({
  value,
  onChange,
  showUpcomingNote = false,
}: Props) {
  const { primaryColor, textColor, iconColor } = useColors();
  const activeEdition = getMushafEdition(value);

  return (
    <View style={styles.wrapper}>
      <View style={styles.grid} accessibilityRole="radiogroup">
        {MUSHAF_EDITIONS.map((edition) => {
          const selected = activeEdition.id === edition.id;
          return (
            <Pressable
              key={edition.id}
              onPress={() => onChange(edition.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${edition.title} - ${edition.subtitle}`}
              style={({ pressed }) => [
                styles.card,
                {
                  borderColor: selected ? primaryColor : iconColor + '30',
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
                numberOfLines={1}
                style={[styles.cardSubtitle, { color: iconColor }]}
              >
                {edition.subtitle}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      {showUpcomingNote ? (
        <ThemedText style={[styles.footnote, { color: iconColor }]}>
          الروايات الإضافية (قالون، الدوري، السوسي، شعبة، البزي) ستُضاف تلقائيًا
          فور تفعيل دعمها للجوّال في open-quran-view.
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 10,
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
  footnote: {
    fontSize: 12,
    lineHeight: 19,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
});
