import React from 'react';
import { Pressable, type PressableProps, StyleSheet, Text } from 'react-native';

import { useColors, useResponsiveLayout } from '@/hooks';
import { getButtonVariantStyles } from '@/utils';

export type ThemedButtonProps = PressableProps & {
  lightColor?: string;
  darkColor?: string;
  /** Allow button to size to its flex/row container instead of 90% full width. */
  inline?: boolean;
  /** Standard theme-aware button variant. */
  variant?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'outlined-primary'
    | 'outlined-secondary'
    | 'danger'
    | 'danger-secondary'
    | 'outlined-danger'
    | 'outlined-danger-secondary';
  children?: React.ReactNode;
};

/**
 * Font-scale-safe themed button that adapts cleanly to system font size
 * changes (`minHeight: 48`, flexible height, clamped `maxFontSizeMultiplier`)
 * while supporting both primitive labels and custom row/icon children cleanly.
 */
export function ThemedButton({
  style,
  inline = false,
  variant = 'default',
  children,
  disabled,
  ...rest
}: ThemedButtonProps) {
  const colors = useColors();
  const { contentMaxWidth } = useResponsiveLayout();
  const variantStyles = getButtonVariantStyles(variant, colors);
  const isOutlined = variant.startsWith('outlined-');

  const renderedChildren = React.Children.map(children, (child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      return (
        <Text
          maxFontSizeMultiplier={1.35}
          style={[styles.text, { color: variantStyles.color }]}
        >
          {child}
        </Text>
      );
    }
    return child;
  });

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={(state) => [
        styles.base,
        inline
          ? styles.inline
          : [styles.fullWidth, { maxWidth: contentMaxWidth }],
        !isOutlined && styles.filledElevation,
        {
          backgroundColor:
            variantStyles.backgroundColor ?? colors.backgroundColor,
          borderColor: variantStyles.borderColor,
          borderWidth: 1,
        },
        state.pressed && styles.pressed,
        disabled && styles.disabled,
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      {renderedChildren}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 12,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  filledElevation: {
    elevation: 1,
  },
  fullWidth: {
    width: '90%',
  },
  inline: {
    flexShrink: 1,
  },
  text: {
    fontFamily: 'Tajawal_700Bold',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    flexShrink: 1,
  },
  pressed: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.5,
  },
});
