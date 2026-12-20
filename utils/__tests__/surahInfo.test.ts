import { describe, expect, it } from 'vitest';

import { getAllSurahInfo, getSurahInfo } from '../surahInfo';

const PUA_REGEX = /[\uE000-\uF8FF]/;

describe('surahInfo helper', () => {
  it('loads all 114 surahs ordered 1 through 114', () => {
    const all = getAllSurahInfo();
    expect(all).toHaveLength(114);
    expect(all[0]?.number).toBe(1);
    expect(all[113]?.number).toBe(114);
  });

  it('provides clean Arabic sections for Al-Fatiha and An-Nas with no PUA artifacts', () => {
    const fatiha = getSurahInfo(1);
    const nas = getSurahInfo(114);

    expect(fatiha).toBeDefined();
    expect(fatiha?.name).toContain('الفاتحة');
    expect(fatiha?.revelationPlace).toBe('makkah');
    expect(fatiha?.versesCount).toBe(7);
    expect(fatiha?.sections.length).toBeGreaterThanOrEqual(5);

    expect(nas).toBeDefined();
    expect(nas?.name).toContain('الناس');
    expect(nas?.versesCount).toBe(6);
    expect(nas?.sections.length).toBeGreaterThanOrEqual(5);

    for (const entry of [fatiha!, nas!]) {
      expect(PUA_REGEX.test(JSON.stringify(entry))).toBe(false);
    }
  });

  it('contains zero Private Use Area characters across all 114 surahs', () => {
    for (const entry of getAllSurahInfo()) {
      expect(PUA_REGEX.test(JSON.stringify(entry))).toBe(false);
    }
  });

  it('returns undefined for out-of-range surah numbers', () => {
    expect(getSurahInfo(0)).toBeUndefined();
    expect(getSurahInfo(-1)).toBeUndefined();
    expect(getSurahInfo(115)).toBeUndefined();
    expect(getSurahInfo(1.5)).toBeUndefined();
  });
});
