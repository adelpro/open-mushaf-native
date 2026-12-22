import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

import { useColors } from '@/hooks';

import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';
import { SegmentedControlProps } from '../types';

/**
 * An iOS-style Segmented Control component rebuilt manually to enforce RTL and custom coloring.
 * Useful for toggling strict enumerators (e.g. active Riwaya, search scopes).
 *
 * @param props - Custom presentation and callback config wrapped in `BaseProps`.
 * @returns An interactive tab strip component row.
 */
export function SegmentedControl({
  options,
  onSelectionChange,
  initialSelectedIndex = -1,
  activeColor = '#007AFF',
  textColor = '#000',
  activeTextColor = '#fff',
  compact = false,
}: SegmentedControlProps) {
  const [selectedIndex, setSelectedIndex] = useState(initialSelectedIndex);
  const { cardColor, iconColor } = useColors();

  // Sync internal state when the prop changes (e.g. async storage hydration
  // or external mutation of the underlying atom after mount).
  useEffect(() => {
    setSelectedIndex(initialSelectedIndex);
  }, [initialSelectedIndex]);

  const handlePress = (index: number) => {
    setSelectedIndex(index);
    onSelectionChange(index);
  };

  return (
    <ThemedView
      style={[
        styles.container,
        {
          backgroundColor: cardColor,
          borderColor: iconColor + '33',
        },
      ]}
    >
      {options.map((option, index) => (
        <TouchableOpacity
          key={index}
          style={[
            styles.option,
            compact && styles.optionCompact,
            index === selectedIndex && { backgroundColor: activeColor },
          ]}
          onPress={() => handlePress(index)}
          accessibilityLabel={option}
          accessibilityRole="radio"
          accessibilityState={{ selected: index === selectedIndex }}
        >
          <ThemedText
            numberOfLines={compact ? 2 : 1}
            style={[
              styles.optionText,
              compact && styles.optionTextCompact,
              {
                color: index === selectedIndex ? activeTextColor : textColor,
              },
            ]}
          >
            {option}
          </ThemedText>
        </TouchableOpacity>
      ))}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  option: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCompact: {
    paddingHorizontal: 4,
  },
  optionText: {
    fontSize: 15,
    fontFamily: 'Tajawal_500Medium',
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  optionTextCompact: {
    fontSize: 13,
    lineHeight: 17,
  },
});
