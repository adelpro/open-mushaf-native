/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { useColorScheme } from 'react-native';

import { useAtomValue } from 'jotai/react';

import { APP_THEMES, type ThemePalette } from '@/constants/Colors';
import { appTheme } from '@/jotai/atoms';

/**
 * Hook to resolve a theme-aware color safely.
 * Will prefer explicitly provided localized colors, otherwise falls back to calculating the active color scheme constant.
 *
 * @param props - Specific color overrides designated for light and dark modes.
 * @param colorName - The key name mapped in the active `ThemePalette`.
 * @returns The resolved hex color string.
 */
export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof ThemePalette,
) {
  const scheme = useColorScheme() ?? 'light';
  const appThemeValue = useAtomValue(appTheme);
  const colorFromProps = props[scheme];

  if (colorFromProps) {
    return colorFromProps;
  }
  const palette = APP_THEMES[appThemeValue] ?? APP_THEMES.emerald;
  return palette[scheme][colorName];
}
