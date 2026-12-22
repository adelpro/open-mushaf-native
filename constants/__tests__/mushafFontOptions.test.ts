import { describe, expect, it } from 'vitest';

import {
  DEFAULT_FONT_VARIANT_ID,
  getMushafFontLabel,
  getMushafFontOptions,
  hasMushafFontChoice,
  ORNAMENT_STYLE_OPTIONS,
} from '../mushafViewOptions';

describe('mushaf font variant options', () => {
  it('lists the default plus the layout variants for hafs-tanzil', () => {
    const options = getMushafFontOptions('hafs-tanzil-unicode');
    expect(options[0].id).toBe(DEFAULT_FONT_VARIANT_ID);
    expect(options.map((o) => o.id)).toContain('amiri');
    expect(options.map((o) => o.id)).not.toContain('kfgqpc-hafs-v30');
  });

  it('exposes a real choice only when the layout lists more than one selectable face', () => {
    expect(hasMushafFontChoice('hafs-tanzil-unicode')).toBe(true);
    expect(hasMushafFontChoice('warsh-azraq-qud-unicode')).toBe(false);
    expect(hasMushafFontChoice('qalun-madani-unicode')).toBe(true);
    expect(hasMushafFontChoice('duri-madani-unicode')).toBe(true);
    expect(hasMushafFontChoice('susi-madani-unicode')).toBe(true);
    expect(hasMushafFontChoice('shubah-madani-unicode')).toBe(true);
    expect(hasMushafFontChoice('bazzi-madani-unicode')).toBe(true);
  });

  it('labels chosen variants in Arabic and falls back to the default label', () => {
    expect(getMushafFontLabel('hafs-tanzil-unicode', 'amiri')).toBe('أميري');
    expect(getMushafFontLabel('hafs-tanzil-unicode', undefined)).toBe(
      'الخط الافتراضي',
    );
    expect(getMushafFontLabel('qalun-madani-unicode', 'kfgqpc-qalun-v30')).toBe(
      'مجمع الملك فهد — قالون',
    );
    expect(getMushafFontLabel('duri-madani-unicode', 'kfgqpc-douri-v20')).toBe(
      'مجمع الملك فهد — الدوري',
    );
    expect(getMushafFontLabel('susi-madani-unicode', 'kfgqpc-susi-v30')).toBe(
      'مجمع الملك فهد — السوسي',
    );
    expect(
      getMushafFontLabel('shubah-madani-unicode', 'kfgqpc-shubah-v30'),
    ).toBe('مجمع الملك فهد — شعبة');
    expect(getMushafFontLabel('bazzi-madani-unicode', 'kfgqpc-bazzi-v30')).toBe(
      'مجمع الملك فهد — البزي',
    );
  });

  it('lists all 6 RN-bundled ornament styles alongside auto and none', () => {
    const ornamentIds = ORNAMENT_STYLE_OPTIONS.map((option) => option.id);
    expect(ornamentIds).toEqual([
      'auto',
      'mushaf-hafs-madinah-mumtaza',
      'mushaf-warsh',
      'mushaf-qalon',
      'mushaf-douri',
      'mushaf-sousi',
      'mushaf-shubah',
      'none',
    ]);
  });
});
