import React from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet } from 'react-native';

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { webKeyActivationProps } from '@/utils/keyboardActivation';

import { ThemedText } from './ThemedText';

interface SegmentOptionProps {
  label: string;
  selected: boolean;
  disabled?: boolean;
  compact?: boolean;
  textColor: string;
  selectedTextColor: string;
  disabledTextColor?: string;
  reduceMotion?: boolean;
  onPress: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
}

const TACTILE_SPRING = {
  damping: 18,
  stiffness: 260,
  mass: 0.6,
};

/**
 * One option inside an animated segmented control. The press dip follows the
 * Open UI tactile-pill reference (Snippets 053): a quick 0.97 scale on touch
 * down and a short spring back on release, skipped for reduced motion.
 */
export function SegmentOption({
  label,
  selected,
  disabled = false,
  compact = false,
  textColor,
  selectedTextColor,
  disabledTextColor,
  reduceMotion = false,
  onPress,
  onLayout,
}: SegmentOptionProps) {
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (disabled) return;
    scale.set(reduceMotion ? 1 : withTiming(0.97, { duration: 80 }));
  };

  const handlePressOut = () => {
    if (disabled) return;
    scale.set(reduceMotion ? 1 : withSpring(1, TACTILE_SPRING));
  };

  const resolvedColor = disabled
    ? (disabledTextColor ?? textColor)
    : selected
      ? selectedTextColor
      : textColor;

  const handleActivate = () => {
    if (!disabled) onPress();
  };

  return (
    <Animated.View style={[styles.wrapper, pressStyle]} onLayout={onLayout}>
      <Pressable
        onPress={disabled ? undefined : onPress}
        {...webKeyActivationProps(handleActivate)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={[styles.pressable, compact && styles.pressableCompact]}
        accessibilityLabel={label}
        accessibilityRole="radio"
        accessibilityState={{ selected, disabled }}
        aria-checked={selected}
        aria-disabled={disabled}
      >
        <ThemedText
          numberOfLines={compact ? 2 : 1}
          style={[
            styles.label,
            compact && styles.labelCompact,
            {
              color: resolvedColor,
              fontFamily: selected ? 'Tajawal_700Bold' : 'Tajawal_500Medium',
            },
          ]}
        >
          {label}
        </ThemedText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    minHeight: 44,
    zIndex: 1,
  },
  pressable: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressableCompact: {
    paddingHorizontal: 4,
  },
  label: {
    fontSize: 15,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  labelCompact: {
    fontSize: 13,
    lineHeight: 17,
  },
});
