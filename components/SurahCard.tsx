import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useRouter } from 'expo-router';
import { InfoIcon } from 'phosphor-react-native';

import IslamicMarkSVG from '@/assets/svgs/islamic-mark.svg';
import { useColors, useResponsiveLayout } from '@/hooks';
import { Surah } from '@/types';
import { ARABIC_NOUNS, formatArabicCount } from '@/utils/arabicPlural';

import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

/**
 * Specific properties dictating the Surah's detail card view.
 */
type Props = {
  /** Global Surah metadata object matching the interface `Surah`. */
  surah: Surah;
  /** Optional handler to open the Surah Info sheet without navigating. */
  onInfoPress?: (surahNumber: number) => void;
};

/**
 * A stylized card representing a specific Quranic chapter (Surah).
 * On press, navigates the user's view to the initial starting page of the selected Surah.
 *
 * @param props - Custom properties defined in `Props`.
 * @returns An interactive mapping tile block formatted within a `Pressable`.
 */
export function SurahCard({ surah, onInfoPress }: Props) {
  const router = useRouter();

  const {
    backgroundColor,
    textColor,
    primaryColor,
    secondaryColor,
    hairlineColor,
  } = useColors();
  const { contentMaxWidth } = useResponsiveLayout();

  const handlePress = () => {
    router.replace({
      pathname: '/',
      params: { page: surah.startingPage, temporary: 'true' },
    });
  };

  return (
    <Pressable
      onPress={handlePress}
      style={[
        styles.container,
        { maxWidth: contentMaxWidth },
        { backgroundColor, borderColor: hairlineColor },
      ]}
    >
      <ThemedView style={styles.content}>
        <ThemedView style={styles.numberContainer}>
          <IslamicMarkSVG
            width={50}
            height={50}
            style={{ position: 'absolute' }}
          />
          <ThemedView style={styles.numberView}>
            <ThemedText style={[styles.number, { color: secondaryColor }]}>
              {surah.number}
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.surahContainer}>
          <ThemedText style={[styles.name, { color: textColor }]}>
            {surah.name}
          </ThemedText>
          <ThemedView style={styles.infoWrapper}>
            <ThemedText style={[styles.infoText, { color: textColor }]}>
              {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
            </ThemedText>
            <ThemedText style={[styles.infoText, { color: textColor }]}>
              {` - `}
            </ThemedText>
            <ThemedText style={[styles.infoText, { color: textColor }]}>
              {formatArabicCount(surah.numberOfAyahs, ARABIC_NOUNS.ayah)}
            </ThemedText>
          </ThemedView>
        </ThemedView>

        {onInfoPress ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onInfoPress(surah.number);
            }}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`معلومات سورة ${surah.name}`}
            style={({ pressed }) => [
              styles.infoButton,
              {
                backgroundColor: primaryColor + '12',
                borderColor: primaryColor + '28',
                opacity: pressed ? 0.65 : 1,
              },
            ]}
          >
            <InfoIcon size={20} color={primaryColor} />
          </Pressable>
        ) : null}
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    display: 'flex',
    alignItems: 'center',
    flexDirection: 'row',
    height: 80,
    width: '100%',
  },
  numberContainer: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  numberView: {
    width: 50,
    height: 50,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  number: {
    fontSize: 16,
    lineHeight: 20,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },

  name: {
    fontSize: 22,
    fontFamily: 'Amiri_400Regular',
    lineHeight: 34,
    padding: 10,
  },
  surahContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flex: 1,
  },
  infoWrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 15,
    marginHorizontal: 10,
  },
  infoText: {
    fontSize: 16,
    fontFamily: 'Tajawal_400Regular',
    marginHorizontal: 2,
  },
  infoButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
