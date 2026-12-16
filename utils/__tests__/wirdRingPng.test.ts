import { describe, expect, it } from 'vitest';

import { renderWirdRingPng } from '@/utils/wirdRingPng';

const PALETTE = {
  accent: '#1E5243',
  gold: '#B59B63',
  sage: '#62A49B',
  hairline: '#E5DFD2',
};

describe('renderWirdRingPng', () => {
  it('renders a 256x256 RGBA PNG for progress rings', () => {
    const png = renderWirdRingPng({
      dailyProgress: 50,
      monthProgress: 37,
      ninetyDayProgress: 62,
      palette: PALETTE,
    });
    expect(Array.from(png.slice(0, 8))).toEqual([
      137, 80, 78, 71, 13, 10, 26, 10,
    ]);
    const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
    expect(view.getUint32(16)).toBe(256);
    expect(view.getUint32(20)).toBe(256);
    expect(png.length).toBeGreaterThan(1000);
  });

  it('changes output when progress changes', () => {
    const a = renderWirdRingPng({
      dailyProgress: 10,
      monthProgress: 0,
      ninetyDayProgress: 0,
      palette: PALETTE,
    });
    const b = renderWirdRingPng({
      dailyProgress: 80,
      monthProgress: 0,
      ninetyDayProgress: 0,
      palette: PALETTE,
    });
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(false);
  });
});
