/**
 * Appearance tokens — ported from the open-tilawa paper-stock theme system
 * (`~/code/open-tilawa/docs/case-studies/theme-system.md`).
 *
 * A paper is a stock and the ink it is printed with. Light/dark mode is
 * orthogonal to the stock, and high contrast is an overlay applied after both.
 * Semantic colours (tajweed highlights, danger) never recolour with the paper.
 */

export type PaletteMode = 'light' | 'dark';

export type PaperId =
  'white' | 'ivory-white' | 'paper' | 'sage' | 'slate' | 'clay' | 'rose';

export type AppearanceColorScheme = 'system' | 'light' | 'dark';

export interface PaperTokens {
  background: string;
  ink: string;
  muted: string;
  line: string;
  surface: string;
  danger: string;
  waveFront: string;
  waveBack: string;
}

export interface ThemePalette {
  text: string;
  background: string;
  tint: string;
  icon: string;
  tabIconDefault: string;
  tabIconSelected: string;
  primary: string;
  primaryLight: string;
  /** Foreground colour that sits on top of a `primary` fill. */
  onPrimary: string;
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

export const DEFAULT_PAPER: PaperId = 'paper';

export const PAPERS: readonly {
  id: PaperId;
  label: string;
  description: string;
}[] = [
  { id: 'white', label: 'أبيض', description: 'ورق أبيض ناصع وحبر أسود' },
  { id: 'ivory-white', label: 'عاجي فاتح', description: 'أبيض دافئ خفيف' },
  { id: 'paper', label: 'ورقي', description: 'ورق كريمي كالمصحف المطبوع' },
  { id: 'sage', label: 'مريمي', description: 'أخضر فاتح وحبر أخضر داكن' },
  { id: 'slate', label: 'رمادي مزرق', description: 'رمادي بارد وحبر كحلي' },
  { id: 'clay', label: 'طيني', description: 'بيج دافئ وحبر بنّي' },
  { id: 'rose', label: 'وردي', description: 'وردي باهت وحبر أرجواني' },
] as const;

export const PAPER_LABELS: Record<PaperId, string> = Object.fromEntries(
  PAPERS.map((paper) => [paper.id, paper.label]),
) as Record<PaperId, string>;

const LIGHT = (tokens: Omit<PaperTokens, 'danger'>): PaperTokens => ({
  ...tokens,
  danger: '#b3261e',
});

const DARK = (tokens: Omit<PaperTokens, 'danger'>): PaperTokens => ({
  ...tokens,
  danger: '#f87171',
});

export const PAPER_TOKENS: Record<PaperId, Record<PaletteMode, PaperTokens>> = {
  white: {
    light: LIGHT({
      background: '#ffffff',
      ink: '#111111',
      muted: '#6b6b6b',
      line: '#e8e8e8',
      surface: '#ffffff',
      waveFront: '#1c4d78',
      waveBack: '#5d97c9',
    }),
    dark: DARK({
      background: '#0b0b0c',
      ink: '#f2f2f2',
      muted: '#9a9a9a',
      line: '#262626',
      surface: '#19191a',
      waveFront: '#a6c9ec',
      waveBack: '#3d6b96',
    }),
  },
  'ivory-white': {
    light: LIGHT({
      background: '#fdfbf7',
      ink: '#111111',
      muted: '#6b6b6b',
      line: '#e9e4da',
      surface: '#fffefb',
      waveFront: '#1c4d78',
      waveBack: '#5d97c9',
    }),
    dark: DARK({
      background: '#0d0c0b',
      ink: '#f2f2f2',
      muted: '#9a9a9a',
      line: '#262421',
      surface: '#191715',
      waveFront: '#a6c9ec',
      waveBack: '#3d6b96',
    }),
  },
  paper: {
    light: LIGHT({
      background: '#f7f2e8',
      ink: '#111111',
      muted: '#6b6b6b',
      line: '#e2dacb',
      surface: '#fffdf9',
      waveFront: '#1c4d78',
      waveBack: '#5d97c9',
    }),
    dark: DARK({
      background: '#151310',
      ink: '#f2f2f2',
      muted: '#9a9a9a',
      line: '#2e2a24',
      surface: '#201c18',
      waveFront: '#a6c9ec',
      waveBack: '#3d6b96',
    }),
  },
  sage: {
    light: LIGHT({
      background: '#eef0e6',
      ink: '#1f2a22',
      muted: '#59645a',
      line: '#d9ddcf',
      surface: '#f7f8f2',
      waveFront: '#2f5145',
      waveBack: '#7f9e8b',
    }),
    dark: DARK({
      background: '#101311',
      ink: '#e8ede6',
      muted: '#9aa79d',
      line: '#262b27',
      surface: '#191d1a',
      waveFront: '#9dc3b2',
      waveBack: '#4a6b5c',
    }),
  },
  slate: {
    light: LIGHT({
      background: '#edf1f5',
      ink: '#16202b',
      muted: '#55606b',
      line: '#d8dfe6',
      surface: '#f8fafc',
      waveFront: '#2a4d6e',
      waveBack: '#7d9cba',
    }),
    dark: DARK({
      background: '#0d1116',
      ink: '#e9eef4',
      muted: '#97a3ae',
      line: '#232a32',
      surface: '#161c23',
      waveFront: '#a3c4e4',
      waveBack: '#45688a',
    }),
  },
  clay: {
    light: LIGHT({
      background: '#f5e9df',
      ink: '#2a1c15',
      muted: '#6b5a50',
      line: '#e6d5c8',
      surface: '#fdf7f2',
      waveFront: '#6a4026',
      waveBack: '#a97a5c',
    }),
    dark: DARK({
      background: '#17110e',
      ink: '#f0e6dd',
      muted: '#a89688',
      line: '#2f2620',
      surface: '#201814',
      waveFront: '#d9a487',
      waveBack: '#6b4630',
    }),
  },
  rose: {
    light: LIGHT({
      background: '#f7e9ea',
      ink: '#2b1520',
      muted: '#6e565d',
      line: '#e6d3d6',
      surface: '#fdf6f6',
      waveFront: '#6b3350',
      waveBack: '#a87a92',
    }),
    dark: DARK({
      background: '#170f13',
      ink: '#f2e6ea',
      muted: '#b09aa2',
      line: '#2e2126',
      surface: '#201418',
      waveFront: '#e0b3c6',
      waveBack: '#6f4056',
    }),
  },
};

/**
 * High-contrast overlay tokens (WCAG-calibrated):
 * light  ink/bg 21:1, muted #595959 7.00:1, line #767676 4.54:1
 * dark   ink/bg 21:1, muted #b3b3b3 10.02:1, line #767676 4.62:1
 */
export const CONTRAST_TOKENS: Record<PaletteMode, PaperTokens> = {
  light: {
    background: '#ffffff',
    ink: '#000000',
    muted: '#595959',
    line: '#767676',
    surface: '#ffffff',
    danger: '#b3261e',
    waveFront: '#0f3352',
    waveBack: '#3d6d97',
  },
  dark: {
    background: '#000000',
    ink: '#ffffff',
    muted: '#b3b3b3',
    line: '#767676',
    surface: '#000000',
    danger: '#f87171',
    waveFront: '#b9d6f2',
    waveBack: '#5c8bb8',
  },
};

/** Text-size increment (sp) applied in high-contrast mode for low-vision users. */
export const CONTRAST_FONT_STEP = 2;

const HIGHLIGHTS: Record<
  PaletteMode,
  Pick<ThemePalette, 'directColor' | 'relatedColor' | 'fuzzyColor'>
> = {
  light: {
    directColor: '#FFD700',
    relatedColor: '#4FC3F7',
    fuzzyColor: '#FF8A65',
  },
  dark: {
    directColor: '#FFA000',
    relatedColor: '#03A9F4',
    fuzzyColor: '#FF5722',
  },
};

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  return [
    Number.parseInt(full.slice(0, 2), 16),
    Number.parseInt(full.slice(2, 4), 16),
    Number.parseInt(full.slice(4, 6), 16),
  ];
}

/** Mixes `from` toward `to` by `amount` (0..1) and returns a hex colour. */
export function mixHex(from: string, to: string, amount: number): string {
  const [fr, fg, fb] = parseHex(from);
  const [tr, tg, tb] = parseHex(to);
  const mix = (a: number, b: number) =>
    Math.round(a * (1 - amount) + b * amount)
      .toString(16)
      .padStart(2, '0');
  return `#${mix(fr, tr)}${mix(fg, tg)}${mix(fb, tb)}`;
}

/**
 * Resolves the final palette for a paper stock, light/dark mode and contrast
 * overlay. Pure — unit-tested for WCAG contrast ratios.
 */
/**
 * Brand accents stay independent from the paper stock so changing paper does
 * not wash the emerald/gold identity away. Values are the pre-paper emerald
 * palette; high-contrast mode overrides them with the ink/background pair.
 */
export interface AccentTokens {
  primary: string;
  primaryLight: string;
  secondary: string;
  tint: string;
  onPrimary: string;
}

export const BRAND_ACCENTS: Record<PaletteMode, AccentTokens> = {
  light: {
    primary: '#1E5243',
    primaryLight: '#62A49B',
    secondary: '#C2B280',
    tint: '#1E5243',
    onPrimary: '#FFFFFF',
  },
  dark: {
    primary: '#1E5243',
    primaryLight: '#62A49B',
    secondary: '#A0A07E',
    tint: '#F1F3F4',
    onPrimary: '#FFFFFF',
  },
};

/**
 * Resolves the active light/dark mode from the in-app setting and the system
 * scheme. Native applies the setting through `Appearance.setColorScheme()`,
 * while web (react-native-web) has no such override — so the in-app setting
 * must be resolved here instead of relying on `useColorScheme()` alone.
 */
export function resolveColorScheme(
  setting: AppearanceColorScheme,
  systemScheme: string | null | undefined,
): PaletteMode {
  if (setting === 'light' || setting === 'dark') {
    return setting;
  }
  return systemScheme === 'dark' ? 'dark' : 'light';
}

export function resolveAppPalette(
  paper: PaperId,
  mode: PaletteMode,
  highContrast: boolean,
): ThemePalette {
  const stock = PAPER_TOKENS[paper] ?? PAPER_TOKENS[DEFAULT_PAPER];
  const tokens = highContrast ? CONTRAST_TOKENS[mode] : stock[mode];
  const accents = BRAND_ACCENTS[mode];
  const primary = highContrast ? tokens.ink : accents.primary;
  const tint = highContrast ? tokens.ink : accents.tint;

  return {
    text: tokens.ink,
    background: tokens.background,
    tint,
    icon: highContrast ? tokens.ink : tokens.muted,
    tabIconDefault: tokens.muted,
    tabIconSelected: tint,
    primary,
    primaryLight: highContrast ? tokens.ink : accents.primaryLight,
    onPrimary: highContrast ? tokens.background : accents.onPrimary,
    secondary: highContrast ? tokens.muted : accents.secondary,
    danger: tokens.danger,
    dangerLight: mixHex(tokens.danger, tokens.background, 0.72),
    ivory: tokens.surface,
    card: tokens.surface,
    disabledIcon: mixHex(tokens.muted, tokens.background, 0.55),
    hairline: tokens.line,
    ...HIGHLIGHTS[mode],
  };
}

/** Dimmable dark-mode mushaf surface: `contrast` 1 = pure paper, lower = darker. */
export function resolveMushafSurface(
  palette: ThemePalette,
  mode: PaletteMode,
  contrast: number,
): string {
  if (mode !== 'dark') {
    return palette.background;
  }
  return mixHex(
    palette.background,
    '#000000',
    Math.min(1, Math.max(0, 1 - contrast)),
  );
}

/** WCAG relative luminance and contrast ratio helpers (exported for tests). */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((value) => value / 255);
  const channel = (c: number) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}
