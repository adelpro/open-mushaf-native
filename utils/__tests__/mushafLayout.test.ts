import { describe, expect, it, vi } from 'vitest';

import { MUSHAF_EDITIONS } from '@/constants/riwayas';

import {
  configureOpenQuranDataSource,
  getPageSizingProps,
  prefetchAdjacentPages,
  resolveMushafLayout,
} from '../mushafLayout';

const { mockGetFirstVerseOfPage, mockSetDataBaseUrl } = vi.hoisted(() => ({
  mockGetFirstVerseOfPage: vi.fn().mockResolvedValue(null),
  mockSetDataBaseUrl: vi.fn(),
}));

vi.mock('open-quran-view/core', () => ({
  setDataBaseUrl: mockSetDataBaseUrl,
}));

vi.mock('open-quran-view/view/rn', () => ({
  getFirstVerseOfPage: mockGetFirstVerseOfPage,
}));

describe('mushafLayout', () => {
  it('maps all 9 riwaya editions and legacy aliases to open-quran-view MushafLayout IDs', () => {
    expect(MUSHAF_EDITIONS).toHaveLength(9);
    expect(resolveMushafLayout('hafs')).toBe('hafs-tanzil-unicode');
    expect(resolveMushafLayout('hafs-madani')).toBe('hafs-madani-unicode');
    expect(resolveMushafLayout('warsh')).toBe('warsh-azraq-qud-unicode');
    expect(resolveMushafLayout('warsh-madani')).toBe(
      'warsh-azraq-madani-unicode',
    );
    expect(resolveMushafLayout('qalun')).toBe('qalun-madani-unicode');
    expect(resolveMushafLayout('duri')).toBe('duri-madani-unicode');
    expect(resolveMushafLayout('susi')).toBe('susi-madani-unicode');
    expect(resolveMushafLayout('shubah')).toBe('shubah-madani-unicode');
    expect(resolveMushafLayout('bazzi')).toBe('bazzi-madani-unicode');
    expect(resolveMushafLayout('qalon-kfqc')).toBe('qalun-madani-unicode');
    expect(resolveMushafLayout('douri-kfqc')).toBe('duri-madani-unicode');
    expect(resolveMushafLayout('shubah-kfqc')).toBe('shubah-madani-unicode');
    expect(resolveMushafLayout(undefined)).toBe('hafs-tanzil-unicode');
    expect(resolveMushafLayout('qalon-libya-awqaf')).toBe(
      'hafs-tanzil-unicode',
    );
  });

  it('prefetches valid N +/- 2 adjacent pages within bounds', () => {
    mockGetFirstVerseOfPage.mockClear();
    prefetchAdjacentPages('hafs-tanzil-unicode', 1, 604);
    expect(mockGetFirstVerseOfPage.mock.calls.map((c) => c[0])).toEqual([2, 3]);

    mockGetFirstVerseOfPage.mockClear();
    prefetchAdjacentPages('hafs-tanzil-unicode', 10, 604);
    expect(mockGetFirstVerseOfPage.mock.calls.map((c) => c[0])).toEqual([
      8, 9, 11, 12,
    ]);

    mockGetFirstVerseOfPage.mockClear();
    prefetchAdjacentPages('hafs-tanzil-unicode', 604, 604);
    expect(mockGetFirstVerseOfPage.mock.calls.map((c) => c[0])).toEqual([
      602, 603,
    ]);
  });

  it('configures custom CDN base URL when EXPO_PUBLIC_QURAN_DATA_CDN is set', () => {
    const prev = process.env.EXPO_PUBLIC_QURAN_DATA_CDN;
    process.env.EXPO_PUBLIC_QURAN_DATA_CDN = 'https://example.com/packs';
    configureOpenQuranDataSource();
    expect(mockSetDataBaseUrl).toHaveBeenCalledWith(
      'https://example.com/packs',
    );
    if (prev === undefined) {
      delete process.env.EXPO_PUBLIC_QURAN_DATA_CDN;
    } else {
      process.env.EXPO_PUBLIC_QURAN_DATA_CDN = prev;
    }
  });

  it('uses the printed 0.7 page aspect with 5% vertical padding on every page', () => {
    for (const page of [1, 2, 3, 604]) {
      expect(getPageSizingProps(page)).toEqual({
        ratio: 0.7,
        verticalPadding: 0.05,
      });
    }
    for (const page of [1, 2, 3, 604]) {
      expect(getPageSizingProps(page, { fillHeight: true })).toEqual({
        ratio: false,
        verticalPadding: 0.05,
      });
    }
  });
});
