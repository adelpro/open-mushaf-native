import type { WordMap } from 'quran-search-engine';
import { describe, expect, it } from 'vitest';

import type { QuranText } from '@/types';

import { computeQuranSearch, EMPTY_SEARCH_OUTPUT } from '../useQuranSearch';

const DEFAULT_OPTIONS = {
  lemma: false,
  root: false,
  fuzzy: false,
  semantic: false,
  isRegex: false,
};

describe('computeQuranSearch', () => {
  it('returns the stable frozen EMPTY_SEARCH_OUTPUT when quranData is null or empty', () => {
    const emptyWordMap = new Map() as WordMap;
    const first = computeQuranSearch({
      quranData: null,
      quranMap: new Map(),
      morphologyMap: new Map(),
      wordMap: emptyWordMap,
      query: 'الله',
      advancedOptions: DEFAULT_OPTIONS,
      fuseInstance: null,
      page: 1,
      limit: 50,
    });
    const second = computeQuranSearch({
      quranData: [],
      quranMap: new Map(),
      morphologyMap: new Map(),
      wordMap: emptyWordMap,
      query: 'الله',
      advancedOptions: DEFAULT_OPTIONS,
      fuseInstance: null,
      page: 1,
      limit: 50,
    });

    expect(first).toBe(EMPTY_SEARCH_OUTPUT);
    expect(second).toBe(EMPTY_SEARCH_OUTPUT);
  });

  it('returns the stable frozen EMPTY_SEARCH_OUTPUT when query is blank', () => {
    const quranData: QuranText[] = [
      {
        gid: 1,
        uthmani: 'بِسْمِ ٱللَّهِ',
        standard: 'بسم الله',
        standard_full: 'بسم الله',
        sura_id: 1,
        aya_id: 1,
        aya_id_display: '١',
        page_id: 1,
        juz_id: 1,
        sura_name: 'الفاتحة',
        sura_name_en: 'Al-Fatihah',
        sura_name_romanization: 'Al-Fatihah',
      } as QuranText,
    ];
    const quranMap = new Map<number, QuranText>([[1, quranData[0]]]);
    const result = computeQuranSearch({
      quranData,
      quranMap,
      morphologyMap: new Map(),
      wordMap: new Map() as WordMap,
      query: '   ',
      advancedOptions: DEFAULT_OPTIONS,
      fuseInstance: null,
      page: 1,
      limit: 50,
    });

    expect(result).toBe(EMPTY_SEARCH_OUTPUT);
  });
});
