import { useColorScheme } from 'react-native';

import { useAtomValue } from 'jotai/react';

import {
  type PaletteMode,
  resolveAppPalette,
  resolveColorScheme,
  type ThemePalette,
} from '@/constants/Colors';
import {
  appColorScheme,
  appearanceHighContrast,
  appearancePaper,
} from '@/jotai/atoms';

/**
 * Resolves the effective light/dark mode from the in-app appearance setting,
 * falling back to the system scheme when set to 'system'.
 *
 * Native mirrors the setting into `Appearance.setColorScheme()` in the root
 * layout, but react-native-web's `Appearance` has no override, so web must
 * consult the atom directly.
 */
export const useAppColorScheme = (): PaletteMode => {
  const schemeSetting = useAtomValue(appColorScheme);
  const systemScheme = useColorScheme();
  return resolveColorScheme(schemeSetting, systemScheme);
};

/**
 * Resolves the active appearance palette (paper stock × light/dark × contrast).
 * The mode follows the in-app setting via `useAppColorScheme()`.
 */
export const useAppPalette = (): ThemePalette => {
  const scheme = useAppColorScheme();
  const paper = useAtomValue(appearancePaper);
  const highContrast = useAtomValue(appearanceHighContrast);
  return resolveAppPalette(paper, scheme, highContrast);
};

/**
 * Hook to retrieve the current application theme colors.
 *
 * @returns An object containing all theme color values (e.g., background, primary, text).
 */
export const useColors = () => {
  const theme = useAppPalette();
  const paper = useAtomValue(appearancePaper);
  const schemeSetting = useAtomValue(appColorScheme);

  return {
    appTheme: paper,
    colorSchemeSetting: schemeSetting,
    backgroundColor: theme.background,
    tintColor: theme.tint,
    textColor: theme.text,
    iconColor: theme.icon,
    primaryColor: theme.primary,
    primaryLightColor: theme.primaryLight,
    onPrimaryColor: theme.onPrimary,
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
