import React from 'react';
import { View } from 'react-native';

import { AwesomeSlider } from '@/components/AwesomeSlider';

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
 * Web & fallback Slider adapter reusing `AwesomeSlider`.
 */
export function NativeSlider({
  value,
  onValueChange,
  min = 0,
  max = 1,
  seedColor = '#0a7ea4',
  accessibilityLabel,
  testID,
}: NativeSliderProps) {
  return (
    <View
      style={{ width: '100%' }}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      <AwesomeSlider
        value={value}
        minimumValue={min}
        maximumValue={max}
        onValueChange={onValueChange}
        primaryColor={seedColor}
      />
    </View>
  );
}
