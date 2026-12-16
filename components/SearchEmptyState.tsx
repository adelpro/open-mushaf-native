import React from 'react';
import { StyleSheet } from 'react-native';

import { BookOpenIcon, WarningCircleIcon } from 'phosphor-react-native';

import { useColors } from '@/hooks';

import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

/**
 * Rendering properties determining the message mode presented when no results populate.
 */
interface SearchEmptyStateProps {
  /** Configures whether it implies 'no query entered' (initial) or 'no records found'. */
  type: 'initial' | 'no-results';
  /** Primary accent color fallback. */
  primaryColor: string;
  /** Red/warm accent color fallback mapped for warnings. */
  dangerColor: string;
}

/**
 * Informational fallback component displaying instructions or alerts
 * based on the empty query stream (initial/no-results).
 *
 * @param props - Payload configuring text strings and colored SVG assets.
 * @returns Centered View providing visual cues to the user when zero results exist.
 */
export function SearchEmptyState({
  type,
  primaryColor,
  dangerColor,
}: SearchEmptyStateProps) {
  const isInitial = type === 'initial';
  const { onPrimaryColor } = useColors();

  return (
    <ThemedView style={styles.emptyContainer}>
      <ThemedView
        style={[
          styles.emptyIconWrapper,
          { backgroundColor: isInitial ? primaryColor : dangerColor },
        ]}
      >
        {isInitial ? (
          <BookOpenIcon size={40} color={onPrimaryColor} />
        ) : (
          <WarningCircleIcon size={40} color="#fff" />
        )}
      </ThemedView>
      <ThemedText type="defaultSemiBold" style={styles.emptyTitle}>
        {isInitial ? 'ابحث في القرآن الكريم' : 'لم يتم العثور على نتائج'}
      </ThemedText>
      <ThemedText style={styles.emptySubtitle}>
        {isInitial
          ? 'أدخل كلمة عربية للبحث عنها في آيات القرآن الكريم.'
          : 'تأكد من كتابة الكلمة بشكل صحيح، أو جرّب كلمة أخرى.'}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 64,
  },
  emptyIconWrapper: {
    width: 84,
    height: 84,
    borderRadius: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 22,
    opacity: 0.8,
  },
});
