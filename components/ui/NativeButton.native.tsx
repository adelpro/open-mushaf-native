import React from 'react';
import { useColorScheme } from 'react-native';

import { Button as ExpoButton, Host } from '@expo/ui';

export type NativeButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'filled' | 'outlined' | 'text';
  disabled?: boolean;
  seedColor?: string;
  testID?: string;
};

/**
 * Native SwiftUI (iOS) / Jetpack Compose (Android) Button via `@expo/ui`.
 */
export function NativeButton({
  label,
  onPress,
  variant = 'filled',
  disabled = false,
  seedColor,
  testID,
}: NativeButtonProps) {
  const colorScheme = useColorScheme();

  return (
    <Host
      matchContents
      colorScheme={colorScheme ?? undefined}
      seedColor={seedColor}
    >
      <ExpoButton
        label={label}
        onPress={onPress}
        variant={variant}
        disabled={disabled}
        testID={testID}
      />
    </Host>
  );
}
