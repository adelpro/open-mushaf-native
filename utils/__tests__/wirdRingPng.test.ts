import { describe, expect, it } from 'vitest';

import { renderRingPng, renderWirdRingPng } from '@/utils/wirdRingPng';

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

describe('renderRingPng', () => {
  const base = {
    progress: 50,
    trackColor: '#346c5f',
    arcColor: '#C2B280',
    text: '50%',
    textColor: '#FFFFFF',
  };

  it('renders a page badge with a centre disc and page number', () => {
    const png = renderRingPng({
      ...base,
      progress: 8.8,
      disc: { color: '#1E5243', radius: 35.5 },
      text: '53',
      textColor: '#FFFFFF',
    });
    const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
    expect(view.getUint32(16)).toBe(256);
    expect(view.getUint32(20)).toBe(256);
    expect(png.length).toBeGreaterThan(1000);
  });

  it('supports decimal percentage text for the mushaf ring', () => {
    const png = renderRingPng({
      ...base,
      progress: 8.8,
      text: '8.8%',
      textColor: '#1E5243',
    });
    expect(Array.from(png.slice(0, 8))).toEqual([
      137, 80, 78, 71, 13, 10, 26, 10,
    ]);
  });

  it('changes output when colours or text change', () => {
    const a = renderRingPng(base);
    const b = renderRingPng({ ...base, arcColor: '#9C7C45' });
    const c = renderRingPng({ ...base, text: '53' });
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(false);
    expect(Buffer.from(a).equals(Buffer.from(c))).toBe(false);
  });
});
