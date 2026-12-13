import { describe, expect, it } from 'vitest';

import { APP_THEME_OPTIONS, APP_THEMES, Colors } from '../Colors';

describe('APP_THEMES', () => {
  it('defines light and dark palettes for emerald and minimal themes', () => {
    expect(APP_THEME_OPTIONS.map((t) => t.id)).toEqual(['emerald', 'minimal']);

    for (const { id } of APP_THEME_OPTIONS) {
      const theme = APP_THEMES[id];
      expect(theme.light.background).toBeTruthy();
      expect(theme.light.text).toBeTruthy();
      expect(theme.light.hairline).toBeTruthy();
      expect(theme.dark.background).toBeTruthy();
      expect(theme.dark.text).toBeTruthy();
      expect(theme.dark.hairline).toBeTruthy();
    }
  });

  it('uses open-quran-view stone-white palette for minimal light theme', () => {
    expect(APP_THEMES.minimal.light.background).toBe('#fafaf9');
    expect(APP_THEMES.minimal.light.text).toBe('#1c1917');
    expect(APP_THEMES.minimal.light.hairline).toBe('#e7e5e4');
  });

  it('keeps legacy Colors export aligned with emerald theme', () => {
    expect(Colors).toBe(APP_THEMES.emerald);
  });
});
