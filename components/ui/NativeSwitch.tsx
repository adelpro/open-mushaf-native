import React from 'react';
import { Switch as RNSwitch, View } from 'react-native';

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
 * Web & fallback Switch adapter matching the native `@expo/ui` Switch API.
 */
export function NativeSwitch({
  value,
  onValueChange,
  label,
  disabled = false,
  seedColor,
  accessibilityLabel,
  testID,
}: NativeSwitchProps) {
  return (
    <View>
      <RNSwitch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={seedColor ? { true: seedColor } : undefined}
        accessibilityLabel={accessibilityLabel ?? label}
        testID={testID}
      />
    </View>
  );
}
