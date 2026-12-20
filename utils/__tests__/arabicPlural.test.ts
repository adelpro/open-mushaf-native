import { describe, expect, it } from 'vitest';

import { ARABIC_NOUNS, formatArabicCount } from '../arabicPlural';

describe('formatArabicCount', () => {
  it('formats feminine ayah counts across all Arabic plural buckets', () => {
    expect(formatArabicCount(0, ARABIC_NOUNS.ayah)).toBe('0 آيات');
    expect(formatArabicCount(1, ARABIC_NOUNS.ayah)).toBe('آية واحدة');
    expect(formatArabicCount(2, ARABIC_NOUNS.ayah)).toBe('آيتان');
    expect(formatArabicCount(3, ARABIC_NOUNS.ayah)).toBe('3 آيات');
    expect(formatArabicCount(6, ARABIC_NOUNS.ayah)).toBe('6 آيات');
    expect(formatArabicCount(7, ARABIC_NOUNS.ayah)).toBe('7 آيات');
    expect(formatArabicCount(10, ARABIC_NOUNS.ayah)).toBe('10 آيات');
    expect(formatArabicCount(11, ARABIC_NOUNS.ayah)).toBe('11 آية');
    expect(formatArabicCount(20, ARABIC_NOUNS.ayah)).toBe('20 آية');
    expect(formatArabicCount(99, ARABIC_NOUNS.ayah)).toBe('99 آية');
    expect(formatArabicCount(100, ARABIC_NOUNS.ayah)).toBe('100 آية');
    expect(formatArabicCount(102, ARABIC_NOUNS.ayah)).toBe('102 آية');
    expect(formatArabicCount(109, ARABIC_NOUNS.ayah)).toBe('109 آيات');
    expect(formatArabicCount(200, ARABIC_NOUNS.ayah)).toBe('200 آية');
    expect(formatArabicCount(286, ARABIC_NOUNS.ayah)).toBe('286 آية');
  });

  it('formats page counts accurately', () => {
    expect(formatArabicCount(1, ARABIC_NOUNS.page)).toBe('صفحة واحدة');
    expect(formatArabicCount(2, ARABIC_NOUNS.page)).toBe('صفحتان');
    expect(formatArabicCount(5, ARABIC_NOUNS.page)).toBe('5 صفحات');
    expect(formatArabicCount(20, ARABIC_NOUNS.page)).toBe('20 صفحة');
    expect(formatArabicCount(604, ARABIC_NOUNS.page)).toBe('604 صفحات');
  });

  it('formats masculine hizb counts including fractional values', () => {
    expect(formatArabicCount(0, ARABIC_NOUNS.hizb)).toBe('0 أحزاب');
    expect(formatArabicCount(1, ARABIC_NOUNS.hizb)).toBe('حزب واحد');
    expect(formatArabicCount(2, ARABIC_NOUNS.hizb)).toBe('حزبان');
    expect(formatArabicCount(5, ARABIC_NOUNS.hizb)).toBe('5 أحزاب');
    expect(formatArabicCount(15, ARABIC_NOUNS.hizb)).toBe('15 حزبًا');
    expect(formatArabicCount(1.5, ARABIC_NOUNS.hizb)).toBe('1.5 حزب');
  });

  it('formats other common Arabic nouns correctly', () => {
    expect(formatArabicCount(2, ARABIC_NOUNS.surah)).toBe('سورتان');
    expect(formatArabicCount(114, ARABIC_NOUNS.surah)).toBe('114 سورة');
    expect(formatArabicCount(2, ARABIC_NOUNS.book)).toBe('كتابان');
    expect(formatArabicCount(12, ARABIC_NOUNS.book)).toBe('12 كتابًا');
    expect(formatArabicCount(7, ARABIC_NOUNS.day)).toBe('7 أيام');
    expect(formatArabicCount(30, ARABIC_NOUNS.juz)).toBe('30 جزءًا');
  });
});
