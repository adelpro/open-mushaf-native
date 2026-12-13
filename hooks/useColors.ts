import { useColorScheme } from 'react-native';

import { useAtomValue } from 'jotai/react';

import { APP_THEMES } from '@/constants';
import { appTheme } from '@/jotai/atoms';

/**
 * Hook to retrieve the current application theme colors.
 * Automatically adapts to the system's light or dark mode setting and selected app theme.
 *
 * @returns An object containing all theme color values (e.g., background, primary, text).
 */
export const useColors = () => {
  const colorScheme = useColorScheme();
  const appThemeValue = useAtomValue(appTheme);
  const palette = APP_THEMES[appThemeValue] ?? APP_THEMES.emerald;
  const theme = palette[colorScheme ?? 'light'];

  return {
    appTheme: appThemeValue,
    backgroundColor: theme.background,
    tintColor: theme.tint,
    textColor: theme.text,
    iconColor: theme.icon,
    primaryColor: theme.primary,
    primaryLightColor: theme.primaryLight,
    secondaryColor: theme.secondary,
    dangerColor: theme.danger,
    dangerLightColor: theme.dangerLight,
    cardColor: theme.card,
    ivoryColor: theme.ivory,
    hairlineColor: theme.hairline,
    tabIconDefaultColor: theme.tabIconDefault,
    disabledIconColor: theme.disabledIcon,

    // Text Highlight colors
    directColor: theme.directColor,
    relatedColor: theme.relatedColor,
    fuzzyColor: theme.fuzzyColor,
  };
};
