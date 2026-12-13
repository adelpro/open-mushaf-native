/**
 * Light/dark color tokens and bar chrome styles for the Mushaf TopMenu.
 */
import { useColorScheme } from 'react-native';

import { EdgeInsets, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/hooks';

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
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const isMinimal = colors.appTheme === 'minimal';

  const barBg = isMinimal
    ? isDark
      ? '#1a1a2e'
      : '#f5f5f4'
    : colors.ivoryColor;
  const primaryText = isMinimal
    ? colors.textColor
    : isDark
      ? colors.textColor
      : colors.primaryColor;
  const iconColor = isMinimal
    ? colors.textColor
    : isDark
      ? colors.primaryLightColor
      : colors.primaryColor;
  const mutedText = colors.iconColor;
  const actionButtonBackground = isMinimal
    ? isDark
      ? 'rgba(255, 255, 255, 0.08)'
      : 'rgba(28, 25, 23, 0.05)'
    : isDark
      ? 'rgba(255, 255, 255, 0.08)'
      : 'rgba(30, 82, 67, 0.07)';
  const progressTrack = isMinimal
    ? isDark
      ? 'rgba(255, 255, 255, 0.16)'
      : 'rgba(28, 25, 23, 0.14)'
    : isDark
      ? 'rgba(98, 164, 155, 0.35)'
      : 'rgba(30, 82, 67, 0.2)';

  return {
    isMinimal,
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
