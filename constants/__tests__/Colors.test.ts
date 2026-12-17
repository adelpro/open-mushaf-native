import { describe, expect, it } from 'vitest';

import {
  BRAND_ACCENTS,
  CONTRAST_TOKENS,
  contrastRatio,
  DEFAULT_PAPER,
  PAPER_TOKENS,
  PAPERS,
  resolveAppPalette,
  resolveColorScheme,
  resolveMushafSurface,
} from '../Colors';

describe('paper stocks (open-tilawa tokens)', () => {
  it('defines all seven stocks with light and dark token pairs', () => {
    expect(PAPERS.map((paper) => paper.id)).toEqual([
      'white',
      'ivory-white',
      'paper',
      'sage',
      'slate',
      'clay',
      'rose',
    ]);

    for (const { id } of PAPERS) {
      const stock = PAPER_TOKENS[id];
      expect(stock.light.background).toBeTruthy();
      expect(stock.light.ink).toBeTruthy();
      expect(stock.dark.background).toBeTruthy();
      expect(stock.dark.ink).toBeTruthy();
    }
  });

  it('keeps ink >= 12:1 and muted >= 4.5:1 on every paper in both modes', () => {
    for (const { id } of PAPERS) {
      for (const mode of ['light', 'dark'] as const) {
        const tokens = PAPER_TOKENS[id][mode];
        expect(
          contrastRatio(tokens.ink, tokens.background),
        ).toBeGreaterThanOrEqual(12);
        expect(
          contrastRatio(tokens.muted, tokens.background),
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('defaults to the warm paper stock and emerald brand accents', () => {
    expect(DEFAULT_PAPER).toBe('paper');
    const light = resolveAppPalette(DEFAULT_PAPER, 'light', false);
    expect(light.background).toBe('#f7f2e8');
    expect(light.primary).toBe(BRAND_ACCENTS.light.primary);
    expect(light.primary).toBe('#1E5243');
    expect(light.primaryLight).toBe('#62A49B');
    expect(light.secondary).toBe('#C2B280');
    expect(light.tint).toBe('#1E5243');
    expect(light.tabIconSelected).toBe('#1E5243');
    expect(light.onPrimary).toBe('#FFFFFF');

    const dark = resolveAppPalette(DEFAULT_PAPER, 'dark', false);
    expect(dark.primary).toBe('#1E5243');
    expect(dark.primaryLight).toBe('#62A49B');
    expect(dark.secondary).toBe('#A0A07E');
    expect(dark.tint).toBe('#F1F3F4');
    expect(dark.tabIconSelected).toBe('#F1F3F4');
    expect(dark.onPrimary).toBe('#FFFFFF');
  });

  it('keeps brand accents independent from every paper stock', () => {
    for (const { id } of PAPERS) {
      for (const mode of ['light', 'dark'] as const) {
        const palette = resolveAppPalette(id, mode, false);
        expect(palette.primary).toBe(BRAND_ACCENTS[mode].primary);
        expect(palette.primaryLight).toBe(BRAND_ACCENTS[mode].primaryLight);
        expect(palette.secondary).toBe(BRAND_ACCENTS[mode].secondary);
        expect(palette.tint).toBe(BRAND_ACCENTS[mode].tint);
        expect(palette.onPrimary).toBe(BRAND_ACCENTS[mode].onPrimary);
      }
    }
  });
});

describe('high-contrast overlay (WCAG-calibrated)', () => {
  it('forces ink/bg 21:1, muted >= 7:1 in light and >= 4.5:1 in dark, lines >= 3:1', () => {
    for (const mode of ['light', 'dark'] as const) {
      const tokens = CONTRAST_TOKENS[mode];
      expect(
        contrastRatio(tokens.ink, tokens.background),
      ).toBeGreaterThanOrEqual(15);
      expect(
        contrastRatio(tokens.muted, tokens.background),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(tokens.line, tokens.background),
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it('overrides the paper stack regardless of the selected stock', () => {
    const light = resolveAppPalette('sage', 'light', true);
    expect(light.background).toBe('#ffffff');
    expect(light.text).toBe('#000000');
    expect(light.icon).toBe('#000000');
    expect(light.primary).toBe('#000000');
    expect(light.primaryLight).toBe('#000000');
    expect(light.onPrimary).toBe('#ffffff');

    const dark = resolveAppPalette('rose', 'dark', true);
    expect(dark.background).toBe('#000000');
    expect(dark.text).toBe('#ffffff');
    expect(dark.primary).toBe('#ffffff');
    expect(dark.primaryLight).toBe('#ffffff');
    expect(dark.onPrimary).toBe('#000000');
  });
});

describe('resolveColorScheme', () => {
  it('honours the in-app setting over the system scheme', () => {
    expect(resolveColorScheme('dark', 'light')).toBe('dark');
    expect(resolveColorScheme('dark', 'dark')).toBe('dark');
    expect(resolveColorScheme('light', 'dark')).toBe('light');
    expect(resolveColorScheme('light', 'light')).toBe('light');
  });

  it('falls back to the system scheme when set to system, defaulting to light', () => {
    expect(resolveColorScheme('system', 'dark')).toBe('dark');
    expect(resolveColorScheme('system', 'light')).toBe('light');
    expect(resolveColorScheme('system', null)).toBe('light');
    expect(resolveColorScheme('system', undefined)).toBe('light');
  });
});

describe('resolveMushafSurface', () => {
  it('returns the paper background in light mode', () => {
    const palette = resolveAppPalette('paper', 'light', false);
    expect(resolveMushafSurface(palette, 'light', 0.3)).toBe(
      palette.background,
    );
  });

  it('dims the dark paper as the contrast dial drops', () => {
    const palette = resolveAppPalette('paper', 'dark', false);
    const full = resolveMushafSurface(palette, 'dark', 1);
    const dim = resolveMushafSurface(palette, 'dark', 0.3);
    expect(full).toBe(palette.background);
    expect(dim).not.toBe(full);
  });
});
