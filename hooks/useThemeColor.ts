/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { useColorScheme } from 'react-native';

import { type ThemePalette } from '@/constants/Colors';
import { useAppPalette } from '@/hooks/useColors';

/**
 * Hook to resolve a theme-aware color safely.
 * Will prefer explicitly provided localized colors, otherwise falls back to the active palette.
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
  const palette = useAppPalette();
  const colorFromProps = props[scheme];

  if (colorFromProps) {
    return colorFromProps;
  }
  return palette[colorName];
}
