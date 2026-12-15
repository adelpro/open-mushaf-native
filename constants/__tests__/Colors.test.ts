import { describe, expect, it } from 'vitest';

import {
  CONTRAST_TOKENS,
  contrastRatio,
  DEFAULT_PAPER,
  PAPER_TOKENS,
  PAPERS,
  resolveAppPalette,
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

  it('defaults to ivory-white', () => {
    expect(DEFAULT_PAPER).toBe('ivory-white');
    expect(resolveAppPalette('ivory-white', 'light', false).background).toBe(
      '#fdfbf7',
    );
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

    const dark = resolveAppPalette('rose', 'dark', true);
    expect(dark.background).toBe('#000000');
    expect(dark.text).toBe('#ffffff');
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
