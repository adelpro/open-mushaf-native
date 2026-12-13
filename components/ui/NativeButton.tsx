import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

export type NativeButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'filled' | 'outlined' | 'text';
  disabled?: boolean;
  seedColor?: string;
  testID?: string;
};

/**
 * Web & fallback Button adapter matching the `@expo/ui` `Button` API.
 */
export function NativeButton({
  label,
  onPress,
  variant = 'filled',
  disabled = false,
  seedColor = '#0a7ea4',
  testID,
}: NativeButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        variant === 'filled' && { backgroundColor: seedColor },
        variant === 'outlined' && {
          borderWidth: 1,
          borderColor: seedColor,
        },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: variant === 'filled' ? '#ffffff' : seedColor },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 14,
    fontFamily: 'Tajawal_700Bold',
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.45,
  },
});
