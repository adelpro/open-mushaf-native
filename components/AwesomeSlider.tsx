import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Slider } from 'react-native-awesome-slider';
import { useSharedValue } from 'react-native-reanimated';

import { useColors } from '@/hooks';
import { layoutDirectionStyle } from '@/utils/layoutDirection';

/**
 * Props for the AwesomeSlider component.
 */
type Props = {
  /** The current value of the slider. */
  value: number;
  /** Callback invoked when the slider value changes. */
  onValueChange: (value: number) => void;
  /** The primary theme color applied to the slider track and bubble. */
  primaryColor: string;
  /** The minimum allowed value (defaults to 0.3). */
  minimumValue?: number;
  /** The maximum allowed value (defaults to 1.0). */
  maximumValue?: number;
  /** Optional snap step for discrete values. */
  step?: number;
  /** Optional formatter for the hover bubble label. */
  formatBubble?: (value: number) => string;
};

/**
 * A customized slider component utilizing Reanimated for smooth performance.
 *
 * @param props - Configuration properties defined in `Props`.
 * @returns A fully functional, themed Slider component.
 */
export function AwesomeSlider({
  value,
  onValueChange,
  primaryColor,
  minimumValue = 0.3,
  maximumValue = 1.0,
  step,
  formatBubble,
}: Props) {
  const { onPrimaryColor } = useColors();
  const progress = useSharedValue(value);
  const min = useSharedValue(minimumValue);
  const max = useSharedValue(maximumValue);

  useEffect(() => {
    progress.value = value;
  }, [value, progress]);

  useEffect(() => {
    min.value = minimumValue;
    max.value = maximumValue;
  }, [minimumValue, maximumValue, min, max]);

  const handleChange = (raw: number) => {
    if (!step || step <= 0) {
      onValueChange(raw);
      return;
    }
    const stepped =
      Math.round((raw - minimumValue) / step) * step + minimumValue;
    const clamped = Math.min(maximumValue, Math.max(minimumValue, stepped));
    const decimals = (step.toString().split('.')[1] ?? '').length;
    onValueChange(Number(clamped.toFixed(decimals)));
  };

  return (
    <View style={styles.wrapper}>
      <Slider
        progress={progress}
        minimumValue={min}
        maximumValue={max}
        sliderHeight={6}
        onValueChange={handleChange}
        bubble={formatBubble ? (v) => formatBubble(v) : (v) => v.toFixed(2)}
        theme={{
          minimumTrackTintColor: primaryColor,
          maximumTrackTintColor: 'rgba(127, 127, 127, 0.24)',
          bubbleBackgroundColor: primaryColor,
          bubbleTextColor: onPrimaryColor,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    ...layoutDirectionStyle('ltr'),
    paddingVertical: 10,
  },
});
