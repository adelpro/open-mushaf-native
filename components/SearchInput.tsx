import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import {
  MagnifyingGlassIcon,
  SlidersHorizontalIcon,
  XCircleIcon,
} from '@/components/icons';
import { useColors } from '@/hooks';

import { ThemedTextInput } from './ThemedTextInput';
import { ThemedView } from './ThemedView';

/**
 * Props for the generalized SearchInput component.
 */
interface SearchInputProps {
  /** Controlled value. */
  value: string;
  /** Callback triggered on input change. */
  onChangeText: (text: string) => void;
  /** Optional immediate-reset handler for the clear button. */
  onClear?: () => void;
  /** Sets progress spinner for debouncing delays. */
  isTyping: boolean;
  /** Sets progress spinner for active async API search fetching. */
  isSearching: boolean;
  /** Current state tracker for the search filter toggles. */
  showOptions: boolean;
  /** State modifier handler. */
  setShowOptions: (show: boolean) => void;
  primaryColor: string;
  secondaryColor: string;
}

/**
 * A combined search input text field bundling a loading indicator, an inline
 * clear action and the options toggle. The clear button replaces the search
 * glyph once text is present, following the Open UI Arc Search field
 * (Snippets 037), while the tactile press stays in the existing paper tokens.
 *
 * @param props - Component dependencies and hooks passing.
 * @returns A cohesive `<TextInput>` based input bar element.
 */
export function SearchInput({
  value,
  onChangeText,
  onClear,
  isTyping,
  isSearching,
  showOptions,
  setShowOptions,
  primaryColor,
  secondaryColor,
}: SearchInputProps) {
  const { cardColor, hairlineColor, iconColor } = useColors();
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value.length > 0;
  const isBusy = isTyping || isSearching;

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onChangeText('');
    }
  };

  return (
    <ThemedView
      style={[
        styles.searchContainer,
        {
          backgroundColor: cardColor,
          borderColor: isFocused ? primaryColor : hairlineColor,
        },
      ]}
    >
      <ThemedTextInput
        variant="outlined"
        style={styles.searchInput}
        placeholder="البحث..."
        value={value}
        cursorColor={secondaryColor}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        accessibilityLabel="البحث في القرآن الكريم"
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
      />

      {hasValue ? (
        isBusy ? (
          <ActivityIndicator
            size="small"
            color={primaryColor}
            style={styles.icon}
          />
        ) : (
          <Pressable
            onPress={handleClear}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="مسح البحث"
            accessibilityHint="اضغط لمسح نص البحث الحالي"
            style={({ pressed }) => [
              styles.clearButton,
              pressed && styles.pressed,
            ]}
          >
            <XCircleIcon size={21} color={iconColor} />
          </Pressable>
        )
      ) : (
        <MagnifyingGlassIcon
          size={20}
          color={primaryColor}
          style={styles.icon}
        />
      )}

      <Pressable
        onPress={() => setShowOptions(!showOptions)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="خيارات البحث المتقدم"
        accessibilityState={{ expanded: showOptions }}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <SlidersHorizontalIcon
          size={20}
          color={showOptions ? primaryColor : iconColor}
          style={styles.icon}
        />
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 10,
    paddingHorizontal: 8,
    minHeight: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    textAlign: 'right',
    paddingVertical: 10,
    borderWidth: 0,
  },
  icon: { marginHorizontal: 6 },
  clearButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 2,
  },
  pressed: { opacity: 0.55 },
});
