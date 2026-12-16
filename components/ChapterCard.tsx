import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useRouter } from 'expo-router';

import IslamicMarkSVG from '@/assets/svgs/islamic-mark.svg';
import { useColors, useResponsiveLayout } from '@/hooks';
import { Chapter } from '@/types';

import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

/**
 * Props for the ChapterCard component.
 */
type Props = {
  /** The specific chapter metadata object to render. */
  chapter: Chapter;
};

/**
 * A clickable card element representing a single Quranic Chapter (Juz/Hizb marker layout).
 * Pressing it navigates the user to the starting page of the selected chapter in a temporary view mode.
 *
 * @param props - Component dependencies.
 * @returns A styled, interactive `Pressable` container displaying chapter information.
 */
export function ChapterCard({ chapter }: Props) {
  const router = useRouter();
  const { backgroundColor, textColor, secondaryColor, hairlineColor } =
    useColors();
  const { contentMaxWidth } = useResponsiveLayout();

  const handlePress = () => {
    router.replace({
      pathname: '/',
      params: { page: chapter.startingPage, temporary: 'true' },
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
              {chapter.number}
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.chapterContainer}>
          <ThemedText style={[styles.name, { color: textColor }]}>
            {chapter.name}
          </ThemedText>
        </ThemedView>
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
  chapterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flex: 1,
  },
});
