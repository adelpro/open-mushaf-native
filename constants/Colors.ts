const primary = '#1E5243';
const secondary = '#C2B280';

const tintColorDark = '#F1F3F4';

export type AppThemeId = 'emerald' | 'minimal';

export const APP_THEME_OPTIONS: readonly {
  id: AppThemeId;
  label: string;
}[] = [
  { id: 'emerald', label: 'زمردي' },
  { id: 'minimal', label: 'أبيض بسيط' },
] as const;

export interface ThemePalette {
  text: string;
  background: string;
  tint: string;
  icon: string;
  tabIconDefault: string;
  tabIconSelected: string;
  primary: string;
  primaryLight: string;
  secondary: string;
  danger: string;
  dangerLight: string;
  ivory: string;
  card: string;
  disabledIcon: string;
  hairline: string;
  directColor: string;
  relatedColor: string;
  fuzzyColor: string;
}

export const APP_THEMES: Record<
  AppThemeId,
  { light: ThemePalette; dark: ThemePalette }
> = {
  emerald: {
    light: {
      text: '#1B1B1B',
      background: '#FAF8F6',
      tint: primary,
      icon: '#6D6D6D',
      tabIconDefault: '#A0A0A0',
      tabIconSelected: primary,
      primary,
      primaryLight: '#62A49B',
      secondary,
      danger: '#C62828',
      dangerLight: '#FFCDD2',
      ivory: '#F9F6EF',
      card: '#FFFFFF',
      disabledIcon: '#CCCCCC',
      hairline: '#E6E1D6',
      directColor: '#FFD700',
      relatedColor: '#4FC3F7',
      fuzzyColor: '#FF8A65',
    },
    dark: {
      text: '#EDEDED',
      background: '#121212',
      tint: tintColorDark,
      icon: '#A0A0A0',
      tabIconDefault: '#666',
      tabIconSelected: tintColorDark,
      primary,
      primaryLight: '#62A49B',
      secondary: '#A0A07E',
      danger: '#EF5350',
      dangerLight: '#E57373',
      ivory: '#2E2E2E',
      card: '#1E1E1E',
      disabledIcon: '#323232',
      hairline: '#2A2A2A',
      directColor: '#FFA000',
      relatedColor: '#03A9F4',
      fuzzyColor: '#FF5722',
    },
  },
  minimal: {
    light: {
      text: '#1c1917',
      background: '#fafaf9',
      tint: '#25313d',
      icon: '#78716c',
      tabIconDefault: '#a8a29e',
      tabIconSelected: '#1c1917',
      primary: '#25313d',
      primaryLight: '#57534e',
      secondary: '#e7e5e4',
      danger: '#b91c1c',
      dangerLight: '#fee2e2',
      ivory: '#fafaf9',
      card: '#ffffff',
      disabledIcon: '#d6d3d1',
      hairline: '#e7e5e4',
      directColor: '#FFD700',
      relatedColor: '#4FC3F7',
      fuzzyColor: '#FF8A65',
    },
    dark: {
      text: '#f5f5f5',
      background: '#1a1a2e',
      tint: '#f5f5f5',
      icon: '#a1a1aa',
      tabIconDefault: '#71717a',
      tabIconSelected: '#f5f5f5',
      primary: '#64748b',
      primaryLight: '#94a3b8',
      secondary: '#2a2a45',
      danger: '#ef4444',
      dangerLight: '#7f1d1d',
      ivory: '#1a1a2e',
      card: '#24243e',
      disabledIcon: '#3f3f46',
      hairline: '#2a2a45',
      directColor: '#FFA000',
      relatedColor: '#03A9F4',
      fuzzyColor: '#FF5722',
    },
  },
};

export const Colors = APP_THEMES.emerald;
