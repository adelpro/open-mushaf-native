import { useColorScheme } from 'react-native';

import { useAtomValue } from 'jotai/react';

import {
  type PaletteMode,
  resolveAppPalette,
  type ThemePalette,
} from '@/constants/Colors';
import {
  appColorScheme,
  appearanceHighContrast,
  appearancePaper,
} from '@/jotai/atoms';

/**
 * Resolves the active appearance palette (paper stock × light/dark × contrast).
 * The mode comes from `useColorScheme()`, which reflects the in-app override
 * applied through `Appearance.setColorScheme()` in the root layout.
 */
export const useAppPalette = (): ThemePalette => {
  const scheme = useColorScheme();
  const paper = useAtomValue(appearancePaper);
  const highContrast = useAtomValue(appearanceHighContrast);
  const mode: PaletteMode = scheme === 'dark' ? 'dark' : 'light';
  return resolveAppPalette(paper, mode, highContrast);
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
