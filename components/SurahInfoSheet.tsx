import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { NativeBottomSheet } from '@/components/ui';
import { useColors } from '@/hooks';
import { ARABIC_NOUNS, formatArabicCount } from '@/utils/arabicPlural';
import { getSurahInfo } from '@/utils/surahInfo';

interface SurahInfoContentProps {
  surahNumber: number;
  embedded?: boolean;
}

/**
 * Reusable Arabic Surah overview (calm editorial header + 3-column metadata
 * strip + structured scholarly card sections from QUL chapters metadata &
 * Al-Bitaqat).
 */
export function SurahInfoContent({
  surahNumber,
  embedded = false,
}: SurahInfoContentProps) {
  const { cardColor, hairlineColor, iconColor, primaryColor, textColor } =
    useColors();
  const info = getSurahInfo(surahNumber);

  if (!info) {
    return (
      <View style={styles.emptyWrap}>
        <ThemedText style={[styles.emptyText, { color: iconColor }]}>
          لا تتوفر معلومات لهذه السورة حاليًا.
        </ThemedText>
      </View>
    );
  }

  const revelationLabel = info.revelationPlace === 'madinah' ? 'مدنية' : 'مكية';
  const versesLabel = formatArabicCount(info.versesCount, ARABIC_NOUNS.ayah);
  const pagesLabel =
    info.pages[0] === info.pages[1]
      ? `ص ${info.pages[0]}`
      : `ص ${info.pages[0]}–${info.pages[1]}`;

  const metadataItems = [
    {
      label: embedded ? 'الآيات' : 'النزول',
      value: embedded ? versesLabel : revelationLabel,
    },
    {
      label: 'ترتيب النزول',
      value: String(info.revelationOrder),
    },
    {
      label: 'المصحف',
      value: pagesLabel,
    },
  ];

  return (
    <View style={[styles.content, embedded && styles.contentEmbedded]}>
      {!embedded ? (
        <View style={styles.headerBlock}>
          <ThemedText style={[styles.surahTitle, { color: textColor }]}>
            {`سورة ${info.name}`}
          </ThemedText>
          <ThemedText style={[styles.surahSubtitle, { color: iconColor }]}>
            {`${revelationLabel} · ${versesLabel}`}
          </ThemedText>
        </View>
      ) : null}

      <View
        style={[
          styles.metaStrip,
          {
            backgroundColor: cardColor,
            borderColor: hairlineColor,
          },
        ]}
      >
        {metadataItems.map((item, index) => (
          <React.Fragment key={item.label}>
            {index > 0 ? (
              <View
                style={[styles.metaDivider, { backgroundColor: hairlineColor }]}
              />
            ) : null}
            <View style={styles.metaCell}>
              <ThemedText style={[styles.metaLabel, { color: iconColor }]}>
                {item.label}
              </ThemedText>
              <ThemedText
                numberOfLines={1}
                style={[styles.metaValue, { color: textColor }]}
              >
                {item.value}
              </ThemedText>
            </View>
          </React.Fragment>
        ))}
      </View>

      <View style={styles.sectionsList}>
        {info.sections.map((section) => (
          <View
            key={section.id}
            style={[
              styles.sectionCard,
              {
                backgroundColor: cardColor,
                borderColor: hairlineColor,
              },
            ]}
          >
            <ThemedText style={[styles.sectionTitle, { color: primaryColor }]}>
              {section.title}
            </ThemedText>
            <ThemedText style={[styles.sectionBody, { color: textColor }]}>
              {section.content}
            </ThemedText>
          </View>
        ))}
      </View>

      <ThemedText style={[styles.sourceFooter, { color: iconColor }]}>
        المصدر: بطاقات القرآن الكريم (albitaqat.com) وبيانات QUL
      </ThemedText>
    </View>
  );
}

interface SurahInfoSheetProps {
  surahNumber: number | null;
  onDismiss: () => void;
}

/**
 * Bottom sheet displaying full Arabic Surah information when tapped from the
 * Surah index list `(i)` button.
 */
export function SurahInfoSheet({
  surahNumber,
  onDismiss,
}: SurahInfoSheetProps) {
  const { cardColor } = useColors();

  return (
    <NativeBottomSheet
      isPresented={surahNumber !== null}
      onDismiss={onDismiss}
      containerColor={cardColor}
      snapPoints={['half']}
    >
      <ScrollView
        style={styles.sheetScroll}
        contentContainerStyle={styles.sheetContent}
        showsVerticalScrollIndicator={false}
      >
        {surahNumber !== null ? (
          <SurahInfoContent surahNumber={surahNumber} />
        ) : null}
      </ScrollView>
    </NativeBottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetScroll: {
    flexGrow: 0,
    maxHeight: '100%',
  },
  sheetContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 28,
  },
  content: {
    width: '100%',
    gap: 14,
  },
  contentEmbedded: {
    paddingTop: 2,
    paddingBottom: 12,
  },
  headerBlock: {
    alignItems: 'center',
    gap: 2,
    paddingBottom: 2,
  },
  surahTitle: {
    fontSize: 26,
    lineHeight: 40,
    fontFamily: 'Amiri_400Regular',
    textAlign: 'center',
    includeFontPadding: false,
  },
  surahSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: 'Tajawal_500Medium',
    textAlign: 'center',
    includeFontPadding: false,
  },
  metaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  metaCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 4,
  },
  metaDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
  },
  metaLabel: {
    fontSize: 11,
    lineHeight: 16,
    fontFamily: 'Tajawal_500Medium',
    textAlign: 'center',
    includeFontPadding: false,
  },
  metaValue: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'center',
    includeFontPadding: false,
  },
  sectionsList: {
    gap: 10,
  },
  sectionCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  sectionTitle: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    includeFontPadding: false,
  },
  sectionBody: {
    fontSize: 15,
    lineHeight: 26,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'justify',
    writingDirection: 'rtl',
  },
  sourceFooter: {
    fontSize: 11,
    lineHeight: 18,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'center',
    paddingTop: 4,
    opacity: 0.75,
  },
  emptyWrap: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Tajawal_500Medium',
    textAlign: 'center',
  },
});
