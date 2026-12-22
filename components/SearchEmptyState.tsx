import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import Animated, {
  FadeInUp,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import {
  BookOpenIcon,
  MagnifyingGlassIcon,
  SparkleIcon,
  WarningCircleIcon,
} from '@/components/icons';
import { useColors } from '@/hooks';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';

import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

/** Curated starter queries that work across the bundled Arabic search data. */
export const SEARCH_SUGGESTIONS = [
  'الرحمن',
  'الصبر',
  'العلم',
  'الجنة',
] as const;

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
  /** Called when a suggested query is chosen; fills and submits the search. */
  onSelectQuery?: (query: string) => void;
}

interface SuggestionRowProps {
  query: string;
  index: number;
  reduceMotion: boolean;
  onPress: (query: string) => void;
}

const TACTILE_SPRING = {
  damping: 18,
  stiffness: 260,
  mass: 0.6,
};

/**
 * A tappable suggestion row. It borrows the sparkle + search-tile row from
 * Open UI Snippets 037 (Arc Search) and the recessed press from Snippets 053
 * (Airbnb tactile pills), adapted to the paper card tokens.
 */
function SuggestionRow({
  query,
  index,
  reduceMotion,
  onPress,
}: SuggestionRowProps) {
  const { cardColor, textColor, primaryColor, hairlineColor } = useColors();
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const entering = reduceMotion
    ? undefined
    : FadeInUp.delay(80 + index * 45).duration(260);

  return (
    <Animated.View entering={entering} style={pressStyle}>
      <Pressable
        onPress={() => {
          triggerSelectionHaptic();
          onPress(query);
        }}
        onPressIn={() => {
          scale.set(reduceMotion ? 1 : withTiming(0.98, { duration: 70 }));
        }}
        onPressOut={() => {
          scale.set(reduceMotion ? 1 : withSpring(1, TACTILE_SPRING));
        }}
        style={[
          styles.suggestionRow,
          { backgroundColor: cardColor, borderColor: hairlineColor },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`ابحث عن ${query}`}
        accessibilityHint="اضغط لملء حقل البحث والبحث عن هذه الكلمة"
      >
        <SparkleIcon size={18} color={primaryColor} weight="fill" />
        <ThemedText style={[styles.suggestionText, { color: textColor }]}>
          {query}
        </ThemedText>
        <View
          style={[
            styles.suggestionSearchBadge,
            {
              backgroundColor: primaryColor + '12',
              borderColor: primaryColor + '22',
            },
          ]}
        >
          <MagnifyingGlassIcon size={17} color={primaryColor} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

/**
 * Informational fallback component displaying instructions or alerts
 * based on the empty query stream (initial/no-results), plus starter queries
 * that turn the empty state into a one-tap path into search.
 *
 * @param props - Payload configuring text strings and colored SVG assets.
 * @returns Centered View providing visual cues to the user when zero results exist.
 */
export function SearchEmptyState({
  type,
  primaryColor,
  dangerColor,
  onSelectQuery,
}: SearchEmptyStateProps) {
  const isInitial = type === 'initial';
  const { onPrimaryColor, iconColor } = useColors();
  const reduceMotion = useReducedMotion() ?? false;

  const contentEntering = reduceMotion ? undefined : FadeInUp.duration(240);

  return (
    <ThemedView style={styles.emptyContainer}>
      <Animated.View entering={contentEntering} style={styles.heroBlock}>
        <ThemedView
          style={[
            styles.emptyIconWrapper,
            { backgroundColor: isInitial ? primaryColor : dangerColor },
          ]}
        >
          {isInitial ? (
            <BookOpenIcon size={34} color={onPrimaryColor} />
          ) : (
            <WarningCircleIcon size={34} color="#fff" />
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
      </Animated.View>

      {onSelectQuery ? (
        <View style={styles.suggestions}>
          <ThemedText style={[styles.suggestionsHeading, { color: iconColor }]}>
            {isInitial ? 'أو ابدأ بكلمة شائعة' : 'جرّب كلمة أخرى'}
          </ThemedText>
          <View style={styles.suggestionsList}>
            {SEARCH_SUGGESTIONS.map((query, index) => (
              <SuggestionRow
                key={query}
                query={query}
                index={index}
                reduceMotion={reduceMotion}
                onPress={onSelectQuery}
              />
            ))}
          </View>
        </View>
      ) : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  heroBlock: {
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyIconWrapper: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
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
    maxWidth: 320,
  },
  suggestions: {
    width: '100%',
    maxWidth: 340,
    alignItems: 'stretch',
    gap: 10,
  },
  suggestionsHeading: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: 'Tajawal_500Medium',
    textAlign: 'center',
  },
  suggestionsList: {
    gap: 8,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 46,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  suggestionText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Tajawal_500Medium',
    textAlign: 'right',
    includeFontPadding: false,
  },
  suggestionSearchBadge: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
