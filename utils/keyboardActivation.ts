import { Platform } from 'react-native';

type WebKeyEvent = {
  key?: string;
  nativeEvent?: { key?: string };
  preventDefault?: () => void;
};

/**
 * Adds Space-key activation for role="radio" and role="tab" controls on web.
 * react-native-web Pressable already handles Enter everywhere but only maps
 * Space to role="button", so this fills that keyboard gap without changing
 * native behaviour.
 */
export function webKeyActivationProps(onActivate: () => void) {
  if (Platform.OS !== 'web') return {};

  const onKeyDown = (event: WebKeyEvent) => {
    const key = event.nativeEvent?.key ?? event.key;
    if (key === ' ' || key === 'Spacebar') {
      event.preventDefault?.();
      onActivate();
    }
  };

  return { onKeyDown };
}
