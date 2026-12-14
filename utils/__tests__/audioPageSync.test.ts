import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  compareVerse,
  consumeAutoTurnedPage,
  findPageForVerse,
  isVerseInPageBounds,
  markAutoTurnedPage,
  type PageVerseAnchor,
  resetAutoTurnedPage,
} from '../audioPageSync';

describe('audioPageSync', () => {
  beforeEach(() => {
    resetAutoTurnedPage();
  });

  afterEach(() => {
    vi.useRealTimers();
    resetAutoTurnedPage();
  });

  it('compares verses across surah and ayah boundaries', () => {
    expect(
      compareVerse({ surah: 2, verse: 15 }, { surah: 2, verse: 16 }),
    ).toBeLessThan(0);
    expect(compareVerse({ surah: 2, verse: 16 }, { surah: 2, verse: 16 })).toBe(
      0,
    );
    expect(
      compareVerse({ surah: 3, verse: 1 }, { surah: 2, verse: 286 }),
    ).toBeGreaterThan(0);
  });

  it('handles Warsh page bounds accurately (2:16 belongs to Page 4, not Page 3)', () => {
    const warshPage3Bounds = {
      start: { surah: 2, verse: 5, wordPosition: 1 },
      nextStart: { surah: 2, verse: 16, wordPosition: 1 },
    };
    const warshPage4Bounds = {
      start: { surah: 2, verse: 16, wordPosition: 1 },
      nextStart: { surah: 2, verse: 24, wordPosition: 1 },
    };

    expect(isVerseInPageBounds({ surah: 2, verse: 16 }, warshPage3Bounds)).toBe(
      false,
    );
    expect(isVerseInPageBounds({ surah: 2, verse: 15 }, warshPage3Bounds)).toBe(
      true,
    );
    expect(isVerseInPageBounds({ surah: 2, verse: 16 }, warshPage4Bounds)).toBe(
      true,
    );
    expect(isVerseInPageBounds({ surah: 2, verse: 24 }, warshPage4Bounds)).toBe(
      false,
    );
  });

  it('includes a verse that spans onto the next page when nextStart.wordPosition > 1', () => {
    const bounds = {
      start: { surah: 2, verse: 280, wordPosition: 1 },
      nextStart: { surah: 2, verse: 282, wordPosition: 24 },
    };

    expect(isVerseInPageBounds({ surah: 2, verse: 282 }, bounds)).toBe(true);
    expect(isVerseInPageBounds({ surah: 2, verse: 283 }, bounds)).toBe(false);
  });

  it('includes all remaining verses on the final page (nextStart === null)', () => {
    const lastPageBounds = {
      start: { surah: 112, verse: 1, wordPosition: 1 },
      nextStart: null,
    };

    expect(isVerseInPageBounds({ surah: 114, verse: 6 }, lastPageBounds)).toBe(
      true,
    );
    expect(isVerseInPageBounds({ surah: 111, verse: 5 }, lastPageBounds)).toBe(
      false,
    );
  });

  it('finds current, next, and arbitrary pages with spanning-verse handling', async () => {
    const pageStarts: Record<number, PageVerseAnchor> = {
      1: { surah: 1, verse: 1, wordPosition: 1 },
      2: { surah: 2, verse: 1, wordPosition: 1 },
      3: { surah: 2, verse: 5, wordPosition: 1 },
      4: { surah: 2, verse: 16, wordPosition: 1 },
      5: { surah: 2, verse: 24, wordPosition: 1 },
      6: { surah: 2, verse: 24, wordPosition: 18 },
      7: { surah: 2, verse: 28, wordPosition: 1 },
    };
    const getPageStart = async (page: number) => pageStarts[page] ?? null;

    expect(
      await findPageForVerse({ surah: 2, verse: 16 }, 4, 7, getPageStart),
    ).toBe(4);
    expect(
      await findPageForVerse({ surah: 2, verse: 16 }, 3, 7, getPageStart),
    ).toBe(4);
    expect(
      await findPageForVerse({ surah: 2, verse: 24 }, 2, 7, getPageStart),
    ).toBe(5);
    expect(
      await findPageForVerse({ surah: 2, verse: 24 }, 6, 7, getPageStart),
    ).toBe(6);
    expect(
      await findPageForVerse({ surah: 2, verse: 28 }, 2, 7, getPageStart),
    ).toBe(7);
  });

  it('tracks and expires automatic page-turn handoffs', () => {
    vi.useFakeTimers();
    vi.setSystemTime(1000);

    markAutoTurnedPage(5);
    expect(consumeAutoTurnedPage(5)).toBe(true);
    expect(consumeAutoTurnedPage(5)).toBe(false);

    markAutoTurnedPage(6);
    expect(consumeAutoTurnedPage(4)).toBe(false);
    expect(consumeAutoTurnedPage(6)).toBe(false);

    markAutoTurnedPage(7);
    vi.setSystemTime(5000);
    expect(consumeAutoTurnedPage(7, 3000)).toBe(false);
  });
});
