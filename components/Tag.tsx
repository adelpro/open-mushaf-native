import React from 'react';
import {
  type AccessibilityRole,
  type AccessibilityState,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native';

import { useColors } from '@/hooks';

import { ThemedText } from './ThemedText';

export type TagTone = 'neutral' | 'accent' | 'danger' | 'quiet';
export type TagSize = 'sm' | 'md';

export type TagProps = {
  /** Visible tag text. */
  label: string;
  /** Visual tone. Ignored when `selected` is provided for interactive tags. */
  tone?: TagTone;
  /** Compact 11px tag or regular 12px tag. */
  size?: TagSize;
  /**
   * Interactive toggle state. When provided, `true` maps to the accent tone
   * and `false` maps to the neutral outline, keeping toggles consistent.
   */
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  accessibilityRole?: AccessibilityRole;
  accessibilityLabel?: string;
  accessibilityState?: AccessibilityState;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  numberOfLines?: number;
  testID?: string;
};

/**
 * Paper-label tag/chip/badge primitive. Shared by reader toggles, filter tags,
 * legends, status badges and metadata labels so every tag keeps the same
 * 7px radius, hairline border, Tajawal 500 metrics and tone tokens.
 */
export function Tag({
  label,
  tone = 'neutral',
  size = 'md',
  selected,
  onPress,
  disabled = false,
  leading,
  trailing,
  accessibilityRole,
  accessibilityLabel,
  accessibilityState,
  style,
  textStyle,
  numberOfLines = 1,
  testID,
}: TagProps) {
  const { textColor, iconColor, primaryColor, dangerColor, hairlineColor } =
    useColors();

  const resolvedTone: TagTone =
    selected === undefined ? tone : selected ? 'accent' : 'neutral';

  const palette =
    resolvedTone === 'accent'
      ? {
          backgroundColor: primaryColor + '12',
          borderColor: primaryColor + '40',
          color: primaryColor,
        }
      : resolvedTone === 'danger'
        ? {
            backgroundColor: dangerColor + '12',
            borderColor: dangerColor + '40',
            color: dangerColor,
          }
        : resolvedTone === 'quiet'
          ? {
              backgroundColor: 'transparent',
              borderColor: 'transparent',
              color: iconColor,
            }
          : {
              backgroundColor: 'transparent',
              borderColor: hairlineColor,
              color: textColor,
            };

  const sizeStyle = size === 'sm' ? styles.sizeSm : styles.sizeMd;
  const contentStyle = [styles.base, sizeStyle, palette, style];

  const content = (
    <>
      {leading ? <View style={styles.slot}>{leading}</View> : null}
      <ThemedText
        numberOfLines={numberOfLines}
        style={[
          styles.label,
          size === 'sm' ? styles.labelSm : styles.labelMd,
          { color: palette.color },
          textStyle,
        ]}
      >
        {label}
      </ThemedText>
      {trailing ? <View style={styles.slot}>{trailing}</View> : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        hitSlop={4}
        testID={testID}
        accessibilityRole={accessibilityRole ?? 'button'}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{
          ...(selected !== undefined ? { selected } : undefined),
          ...(disabled ? { disabled: true } : undefined),
          ...accessibilityState,
        }}
        style={({ pressed }) => [
          contentStyle,
          disabled && styles.disabled,
          pressed && !disabled ? styles.pressed : undefined,
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View
      testID={testID}
      accessible={accessibilityLabel != null}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      style={contentStyle}
    >
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 7,
    borderWidth: StyleSheet.hairlineWidth,
    alignSelf: 'flex-start',
  },
  sizeSm: {
    minHeight: 32,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  sizeMd: {
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  label: {
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
    textAlignVertical: 'center',
    flexShrink: 1,
  },
  labelSm: {
    fontSize: 11,
    lineHeight: 16,
  },
  labelMd: {
    fontSize: 12,
    lineHeight: 18,
  },
  slot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.65,
  },
});
