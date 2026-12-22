import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import Animated from 'react-native-reanimated';

import { useColors } from '@/hooks';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';

import { SegmentedControlProps } from '../types';
import { SegmentOption } from './SegmentOption';
import { ThemedView } from './ThemedView';
import { useSegmentedIndicator } from './useSegmentedIndicator';

/**
 * An iOS-style Segmented Control rebuilt for RTL and custom colouring.
 * A single selection indicator slides between equal-width options instead of
 * repainting each tab, with tactile press feedback and haptic selection.
 *
 * Adapted from Open UI Snippets 082 (period switch picker) and Snippets 053
 * (tactile category pills).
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
  const { reduceMotion, onSegmentLayout, indicatorStyle } =
    useSegmentedIndicator(selectedIndex);

  // Sync internal state when the prop changes (e.g. async storage hydration
  // or external mutation of the underlying atom after mount).
  useEffect(() => {
    setSelectedIndex(initialSelectedIndex);
  }, [initialSelectedIndex]);

  const handlePress = (index: number) => {
    if (index !== selectedIndex) {
      triggerSelectionHaptic();
      setSelectedIndex(index);
    }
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
      <Animated.View
        pointerEvents="none"
        style={[
          styles.indicator,
          { backgroundColor: activeColor },
          indicatorStyle,
        ]}
      />
      {options.map((option, index) => (
        <SegmentOption
          key={index}
          label={option}
          selected={index === selectedIndex}
          compact={compact}
          textColor={textColor}
          selectedTextColor={activeTextColor}
          reduceMotion={reduceMotion}
          onPress={() => handlePress(index)}
          onLayout={(event) => onSegmentLayout(index, event)}
        />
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
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: 2,
    bottom: 2,
    left: 0,
    borderRadius: 8,
  },
});
