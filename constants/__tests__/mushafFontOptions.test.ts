import { describe, expect, it } from 'vitest';

import {
  DEFAULT_FONT_VARIANT_ID,
  getMushafFontLabel,
  getMushafFontOptions,
  hasMushafFontChoice,
} from '../mushafViewOptions';

describe('mushaf font variant options', () => {
  it('lists the default plus the layout variants for hafs-tanzil', () => {
    const options = getMushafFontOptions('hafs-tanzil-unicode');
    expect(options[0].id).toBe(DEFAULT_FONT_VARIANT_ID);
    expect(options.map((o) => o.id)).toContain('amiri');
    expect(options.map((o) => o.id)).not.toContain('kfgqpc-hafs-v30');
  });

  it('exposes a real choice only when the layout ships more than one face', () => {
    expect(hasMushafFontChoice('hafs-tanzil-unicode')).toBe(true);
    expect(hasMushafFontChoice('warsh-azraq-qud-unicode')).toBe(false);
  });

  it('labels a chosen variant and falls back to the default label', () => {
    expect(getMushafFontLabel('hafs-tanzil-unicode', 'amiri')).toBe('أميري');
    expect(getMushafFontLabel('hafs-tanzil-unicode', undefined)).toBe(
      'الخط الافتراضي',
    );
  });
});
