import { describe, expect, it } from 'vitest';

import { parseTafseerParagraphs } from '../useTafseerContent';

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
