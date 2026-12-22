import { describe, expect, it } from 'vitest';

import { getAhkamAvailability } from '../ahkamCapability';

describe('getAhkamAvailability', () => {
  it('returns available only for ahkam-capable layouts when enabled', () => {
    expect(getAhkamAvailability('hafs-tanzil-unicode', true)).toBe('available');
    expect(getAhkamAvailability('warsh-azraq-qud-unicode', true)).toBe(
      'available',
    );
  });

  it('returns disabled for ahkam-capable layouts when toggled off', () => {
    expect(getAhkamAvailability('hafs-tanzil-unicode', false)).toBe('disabled');
    expect(getAhkamAvailability('warsh-azraq-qud-unicode', false)).toBe(
      'disabled',
    );
  });

  it('returns unsupported for print-only editions and non-ahkam riwayat', () => {
    const unsupportedLayouts = [
      'hafs-madani-unicode',
      'warsh-azraq-madani-unicode',
      'qalun-madani-unicode',
      'duri-madani-unicode',
      'susi-madani-unicode',
      'shubah-madani-unicode',
      'bazzi-madani-unicode',
      'unknown-layout',
    ];
    for (const layout of unsupportedLayouts) {
      expect(getAhkamAvailability(layout, true), `${layout} (on)`).toBe(
        'unsupported',
      );
      expect(getAhkamAvailability(layout, false), `${layout} (off)`).toBe(
        'unsupported',
      );
    }
  });
});
