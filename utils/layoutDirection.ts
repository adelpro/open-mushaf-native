import { Platform, type ViewStyle } from 'react-native';

export type LayoutDirection = 'ltr' | 'rtl';

/**
 * Returns a platform-safe ViewStyle for setting container layout direction.
 *
 * - Native (iOS/Android): Yoga accepts `direction: 'ltr' | 'rtl'` on `ViewStyle`.
 * - Web (`react-native-web`): `StyleSheet.create` rejects and strips `direction`,
 *   while `writingDirection` compiles to CSS `direction`.
 */
export function layoutDirectionStyle(
  dir: LayoutDirection,
  os: string = Platform.OS,
): ViewStyle {
  if (os === 'web') {
    return { writingDirection: dir } as ViewStyle;
  }
  return { direction: dir };
}
