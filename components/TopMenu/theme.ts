/**
 * Light/dark color tokens and bar chrome styles for the Mushaf TopMenu.
 */
import { useColorScheme } from 'react-native';

import { useAtomValue } from 'jotai/react';
import { EdgeInsets, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/hooks';
import { appearanceHighContrast } from '@/jotai/atoms';

export interface TopMenuTheme {
  isMinimal: boolean;
  accentColor: string;
  iconColor: string;
  primaryText: string;
  mutedText: string;
  cardColor: string;
  hairlineColor: string;
  actionButtonBackground: string;
  progressTrack: string;
  barContainerStyle: {
    backgroundColor: string;
    borderBottomColor: string;
    paddingTop: number;
    paddingLeft: number;
    paddingRight: number;
  };
}

function getBarContainerStyle(
  backgroundColor: string,
  borderBottomColor: string,
  insets: EdgeInsets,
) {
  return {
    backgroundColor,
    borderBottomColor,
    paddingTop: Math.max(insets.top, 8),
    paddingLeft: Math.max(insets.left, 14),
    paddingRight: Math.max(insets.right, 14),
  };
}

export function useTopMenuTheme(): TopMenuTheme {
  const colors = useColors();
  const highContrast = useAtomValue(appearanceHighContrast);
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();

  const barBg = colors.ivoryColor;
  const primaryText = isDark ? colors.textColor : colors.primaryColor;
  const iconColor = isDark ? colors.primaryLightColor : colors.primaryColor;
  const mutedText = colors.iconColor;
  const actionButtonBackground = highContrast
    ? isDark
      ? 'rgba(255, 255, 255, 0.08)'
      : 'rgba(0, 0, 0, 0.05)'
    : isDark
      ? 'rgba(255, 255, 255, 0.08)'
      : 'rgba(30, 82, 67, 0.07)';
  const progressTrack = highContrast
    ? isDark
      ? 'rgba(255, 255, 255, 0.18)'
      : 'rgba(0, 0, 0, 0.16)'
    : isDark
      ? 'rgba(98, 164, 155, 0.35)'
      : 'rgba(30, 82, 67, 0.2)';

  return {
    isMinimal: false,
    accentColor: colors.primaryColor,
    iconColor,
    primaryText,
    mutedText,
    cardColor: colors.cardColor,
    hairlineColor: colors.hairlineColor,
    actionButtonBackground,
    progressTrack,
    barContainerStyle: getBarContainerStyle(
      barBg,
      colors.hairlineColor,
      insets,
    ),
  };
}
