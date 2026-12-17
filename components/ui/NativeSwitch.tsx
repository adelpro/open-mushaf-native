import React from 'react';
import {
  Switch as RNSwitch,
  type SwitchProps,
  View,
  type ViewProps,
} from 'react-native';

export type NativeSwitchProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label?: string;
  disabled?: boolean;
  seedColor?: string;
  accessibilityLabel?: string;
  testID?: string;
};

type StoppableEvent = {
  stopPropagation: () => void;
  nativeEvent?: { stopPropagation?: () => void };
};

const stopPressPropagation = (event: StoppableEvent) => {
  event.stopPropagation();
  event.nativeEvent?.stopPropagation?.();
};

// react-native-web-only wrapper props (not in RN's ViewProps types):
// - `dir: 'ltr'`: RNW's Switch positions its thumb with CSS logical properties
//   (`start`, `insetInlineStart`, `marginStart`) that misplace it under the
//   app's RTL document; keeping the switch LTR keeps the thumb inside the track.
// - stop mouse/touch/click bubbling: settings rows wrap the switch in a
//   Pressable that toggles too, so a bubbled press would toggle twice and
//   cancel out.
const SWITCH_WRAPPER_PROPS = {
  dir: 'ltr',
  onMouseDown: stopPressPropagation,
  onMouseUp: stopPressPropagation,
  onTouchStart: stopPressPropagation,
  onTouchEnd: stopPressPropagation,
  onClick: stopPressPropagation,
} as unknown as ViewProps;

// RNW's Switch falls back to `trackColor.false` for the unchecked track, so an
// object missing `false` renders a transparent track. Both keys are required.
const TRACK_OFF = '#9CA3AF';
const TRACK_ON = '#1E5243';
const THUMB_COLOR = '#FFFFFF';

/** react-native-web-only prop not present in RN's `SwitchProps` types. */
type WebSwitchProps = SwitchProps & { activeThumbColor?: string };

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
  const switchProps: WebSwitchProps = {
    value,
    onValueChange,
    disabled,
    trackColor: { false: TRACK_OFF, true: seedColor ?? TRACK_ON },
    thumbColor: THUMB_COLOR,
    activeThumbColor: THUMB_COLOR,
    accessibilityLabel: accessibilityLabel ?? label,
    testID,
  };

  return (
    <View
      {...SWITCH_WRAPPER_PROPS}
      style={disabled ? styles.disabled : undefined}
    >
      <RNSwitch {...(switchProps as SwitchProps)} />
    </View>
  );
}

const styles = {
  disabled: { opacity: 0.5 },
} as const;
