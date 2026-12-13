import { describe, expect, it } from 'vitest';

import {
  extractWordParagraphs,
  parseTafseerParagraphs,
  selectQuranWordsEntry,
  type WordTafseerMap,
} from '../useTafseerContent';

describe('parseTafseerParagraphs', () => {
  it('returns fallback message when text is missing or empty', () => {
    expect(parseTafseerParagraphs(undefined)).toEqual(['لا يوجد تفسير.']);
    expect(parseTafseerParagraphs('')).toEqual(['لا يوجد تفسير.']);
    expect(parseTafseerParagraphs('   ')).toEqual(['لا يوجد تفسير.']);
    expect(parseTafseerParagraphs('<p></p>')).toEqual(['لا يوجد تفسير.']);
  });

  it('handles plain text tafseer like muyassar', () => {
    expect(
      parseTafseerParagraphs('  سورة الفاتحة   سميت هذه السورة بالفاتحة. '),
    ).toEqual(['سورة الفاتحة سميت هذه السورة بالفاتحة.']);
  });

  it('splits <p>, <br/>, and malformed </p<p> tags into paragraphs', () => {
    const raw =
      '<p>الفقرة الأولى.</p><p>الفقرة الثانية.</p<p>الفقرة الثالثة.<br/>تابع الثالثة.</p>';
    expect(parseTafseerParagraphs(raw)).toEqual([
      'الفقرة الأولى.',
      'الفقرة الثانية.',
      'الفقرة الثالثة.',
      'تابع الثالثة.',
    ]);
  });

  it('numbers <ol><li> items and decodes entities', () => {
    const raw =
      '<ol><li>الأول &quot;نص&quot;</li><li>الثاني &nbsp; هنا</li></ol>';
    expect(parseTafseerParagraphs(raw)).toEqual([
      '1. الأول "نص"',
      '2. الثاني هنا',
    ]);
  });
});

describe('selectQuranWordsEntry', () => {
  const sampleMap: WordTafseerMap = {
    '1:1': { surah: 1, verse: 1, tafseer: 'تفسير البسملة كاملًا' },
    '1:1:3': {
      surah: 1,
      verse: 1,
      position: 3,
      text: 'الرحمن',
      tafseer: '`الرَّحْمَٰنِ`: ذو الرحمة الواسعة',
    },
  };

  it('returns cleaned word entry in word mode and falls back to ayah if missing', () => {
    const wordHit = selectQuranWordsEntry(sampleMap, 1, 1, 3, 'word');
    expect(wordHit).toEqual({
      text: 'الرحمن',
      paragraphs: ['الرَّحْمَٰنِ: ذو الرحمة الواسعة'],
      isFallbackAyah: false,
    });

    const fallbackHit = selectQuranWordsEntry(sampleMap, 1, 1, 99, 'word');
    expect(fallbackHit).toEqual({
      paragraphs: ['تفسير البسملة كاملًا'],
      isFallbackAyah: true,
    });
  });

  it('returns ayah entry in ayah mode', () => {
    const ayahHit = selectQuranWordsEntry(sampleMap, 1, 1, 3, 'ayah');
    expect(ayahHit).toEqual({
      paragraphs: ['تفسير البسملة كاملًا'],
      isFallbackAyah: false,
    });
  });
});

describe('extractWordParagraphs', () => {
  it('filters earab and maany paragraphs matching the tapped Arabic word', () => {
    const paragraphs = parseTafseerParagraphs(
      '<p>(اسْمَ) اسم مجرور.</p><p>(الرَّحْمنِ) وزنه فعلان.</p><p>(الرَّحِيمِ) وزنه فعيل.</p>',
    );
    expect(extractWordParagraphs(paragraphs, 'ٱلرَّحْمَٰنِ')).toEqual([
      '(الرَّحْمنِ) وزنه فعلان.',
    ]);
  });

  it('falls back to all paragraphs when no headword matches', () => {
    const paragraphs = ['ربّ العالمين : مربّيهم ومالكهم'];
    expect(extractWordParagraphs(paragraphs, 'غيرموجود')).toEqual(paragraphs);
  });
});
