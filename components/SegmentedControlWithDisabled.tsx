import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import Animated from 'react-native-reanimated';

import { useColors } from '@/hooks';
import { SegmentedControlProps } from '@/types';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';

import { SegmentOption } from './SegmentOption';
import { ThemedView } from './ThemedView';
import { useSegmentedIndicator } from './useSegmentedIndicator';

/**
 * Segmented control variant that supports disabled options, sharing the same
 * sliding indicator and tactile press behaviour as SegmentedControl.
 */
export function SegmentedControlWithDisabled({
  options,
  onSelectionChange,
  initialSelectedIndex = 0,
  activeColor = '#007AFF',
  textColor = '#000',
  activeTextColor = '#fff',
  disabledTextColor = '#999',
  activeDisabledColor = '#E0E0E0',
  disabledIndices = [],
  compact = false,
}: SegmentedControlProps) {
  const [selectedIndex, setSelectedIndex] = useState(
    initialSelectedIndex !== undefined ? initialSelectedIndex : -1,
  );
  const { cardColor, iconColor } = useColors();
  const { reduceMotion, onSegmentLayout, indicatorStyle } =
    useSegmentedIndicator(selectedIndex);

  // Sync internal state when the prop changes (e.g. async storage hydration
  // or external mutation of the underlying atom after mount).
  useEffect(() => {
    setSelectedIndex(
      initialSelectedIndex !== undefined ? initialSelectedIndex : -1,
    );
  }, [initialSelectedIndex]);

  const handlePress = (index: number) => {
    if (disabledIndices.includes(index)) return;
    if (index !== selectedIndex) {
      triggerSelectionHaptic();
      setSelectedIndex(index);
    }
    onSelectionChange(index);
  };

  const selectedIsDisabled = disabledIndices.includes(selectedIndex);
  const indicatorColor = selectedIsDisabled ? activeDisabledColor : activeColor;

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
          { backgroundColor: indicatorColor },
          indicatorStyle,
        ]}
      />
      {options.map((option, index) => (
        <SegmentOption
          key={index}
          label={option}
          selected={index === selectedIndex}
          disabled={disabledIndices.includes(index)}
          compact={compact}
          textColor={textColor}
          selectedTextColor={activeTextColor}
          disabledTextColor={disabledTextColor}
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
