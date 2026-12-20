import { describe, expect, it } from 'vitest';

import {
  BOOK_VIEW_MODES,
  DEFAULT_BOOK_VIEW_MODE,
  getBookViewModeByIndex,
  getBookViewModeIndex,
  getPageAyahs,
  resolveEffectiveBookView,
} from '../bookView';

describe('bookView helpers', () => {
  it('round-trips book view mode indices with double as default fallback', () => {
    expect(DEFAULT_BOOK_VIEW_MODE).toBe('double');
    expect(getBookViewModeIndex('single')).toBe(0);
    expect(getBookViewModeIndex('double')).toBe(1);
    expect(getBookViewModeIndex('tafseer')).toBe(2);

    expect(getBookViewModeByIndex(0)).toBe('single');
    expect(getBookViewModeByIndex(1)).toBe('double');
    expect(getBookViewModeByIndex(2)).toBe('tafseer');
    expect(getBookViewModeByIndex(99)).toBe('double');
    expect(getBookViewModeByIndex(-1)).toBe('double');
    expect(BOOK_VIEW_MODES).toEqual(['single', 'double', 'tafseer']);
  });

  it('falls back to single on narrow screens and preserves preferred mode on wide screens', () => {
    expect(resolveEffectiveBookView('double', false)).toBe('single');
    expect(resolveEffectiveBookView('tafseer', false)).toBe('single');
    expect(resolveEffectiveBookView('single', false)).toBe('single');

    expect(resolveEffectiveBookView('single', true)).toBe('single');
    expect(resolveEffectiveBookView('double', true)).toBe('double');
    expect(resolveEffectiveBookView('tafseer', true)).toBe('tafseer');
  });

  it('extracts deduplicated ordered ayahs from a 1-based page index', () => {
    const mockAyaData = [
      [
        [1, 1, 10, 20],
        [1, 2, 10, 30],
        [1, 2, 50, 30],
        [1, 3, 10, 40],
      ],
      [
        [113, 5, 10, 20],
        [114, 1, 10, 30],
        [114, 2, 10, 40],
        [114, 1, 80, 30],
      ],
    ] as const;

    expect(getPageAyahs(mockAyaData, 1)).toEqual([
      { surah: 1, aya: 1 },
      { surah: 1, aya: 2 },
      { surah: 1, aya: 3 },
    ]);
    expect(getPageAyahs(mockAyaData, 2)).toEqual([
      { surah: 113, aya: 5 },
      { surah: 114, aya: 1 },
      { surah: 114, aya: 2 },
    ]);
  });

  it('returns an empty list for out-of-bounds page numbers', () => {
    const mockAyaData = [[[1, 1, 0, 0]]] as const;
    expect(getPageAyahs(mockAyaData, 0)).toEqual([]);
    expect(getPageAyahs(mockAyaData, -3)).toEqual([]);
    expect(getPageAyahs(mockAyaData, 2)).toEqual([]);
    expect(getPageAyahs([], 1)).toEqual([]);
  });
});
