import React from 'react';
import { useColorScheme } from 'react-native';

import { Slider as ExpoSlider, Host } from '@expo/ui';

export type NativeSliderProps = {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  seedColor?: string;
  accessibilityLabel?: string;
  testID?: string;
};

/**
 * Native SwiftUI (iOS) / Jetpack Compose (Android) Slider via `@expo/ui`.
 */
export function NativeSlider({
  value,
  onValueChange,
  min = 0,
  max = 1,
  step,
  disabled = false,
  seedColor,
  testID,
}: NativeSliderProps) {
  const colorScheme = useColorScheme();

  return (
    <Host
      matchContents={{ vertical: true }}
      style={{ width: '100%' }}
      colorScheme={colorScheme ?? undefined}
      seedColor={seedColor}
    >
      <ExpoSlider
        value={value}
        onValueChange={onValueChange}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        testID={testID}
      />
    </Host>
  );
}
