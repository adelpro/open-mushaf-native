import React from 'react';
import { useColorScheme } from 'react-native';

import { Switch as ExpoSwitch, Host } from '@expo/ui';

export type NativeSwitchProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label?: string;
  disabled?: boolean;
  seedColor?: string;
  accessibilityLabel?: string;
  testID?: string;
};

/**
 * Native SwiftUI (iOS) / Jetpack Compose (Android) Switch via `@expo/ui`.
 */
export function NativeSwitch({
  value,
  onValueChange,
  label,
  disabled = false,
  seedColor,
  testID,
}: NativeSwitchProps) {
  const colorScheme = useColorScheme();

  return (
    <Host
      matchContents
      colorScheme={colorScheme ?? undefined}
      seedColor={seedColor}
    >
      <ExpoSwitch
        value={value}
        onValueChange={onValueChange}
        label={label}
        disabled={disabled}
        testID={testID}
      />
    </Host>
  );
}
