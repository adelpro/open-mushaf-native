import { useMemo } from 'react';

import { TafseerAya } from '@/types';

export type WordTafseerEntry = {
  text?: string;
  tafseer: string;
  verse: number;
  surah: number;
  position?: number;
};

export type WordTafseerMap = Record<string, WordTafseerEntry>;

type UseFormattedTafseerParams = {
  tafseerData: TafseerAya[] | null;
  surah: number;
  aya: number;
};

const NAMED_ENTITIES: Record<string, string> = {
  nbsp: ' ',
  quot: '"',
  amp: '&',
  lt: '<',
  gt: '>',
  apos: "'",
  laquo: '«',
  raquo: '»',
  ndash: '–',
  mdash: '—',
};

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_match, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16)),
    )
    .replace(/&#([0-9]+);/g, (_match, dec: string) =>
      String.fromCodePoint(parseInt(dec, 10)),
    )
    .replace(
      /&([a-zA-Z]+);/g,
      (match, name: string) => NAMED_ENTITIES[name.toLowerCase()] ?? match,
    );
}

/**
 * Normalizes raw HTML tafseer strings (including malformed `</p<p>` or `<ol><li>` lists)
 * into clean plain-text paragraphs suitable for full-width justified Arabic rendering.
 */
export function parseTafseerParagraphs(rawText: string | undefined): string[] {
  if (!rawText || !rawText.trim() || rawText.trim() === '<p></p>') {
    return ['لا يوجد تفسير.'];
  }

  // Fix malformed </p<p> occurrences present in some tafseer dumps
  const normalized = rawText.replace(/<\/p<p>/gi, '</p><p>');

  // Convert ordered list items to numbered paragraphs
  const withOrderedLists = normalized.replace(
    /<ol[^>]*>([\s\S]*?)<\/ol>/gi,
    (_match, listBody: string) => {
      let itemIndex = 1;
      return listBody.replace(
        /<li[^>]*>([\s\S]*?)<\/li>/gi,
        (_liMatch, itemBody: string) => `\n${itemIndex++}. ${itemBody}\n`,
      );
    },
  );

  // Break on block/line tags and strip any remaining HTML markup
  const withBreaks = withOrderedLists
    .replace(/<\/?(p|br|div|ul|ol|li)\b[^>]*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  const decoded = decodeHtmlEntities(withBreaks);

  const paragraphs = decoded
    .split(/[\r\n]+/)
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line) => line.length > 0);

  return paragraphs.length > 0 ? paragraphs : ['لا يوجد تفسير.'];
}

/**
 * Strips Arabic diacritics, tatweel, and normalizes hamza/alef variants so
 * Mushaf word tokens match headwords in `earab` and `maany` tafseer books.
 */
export function normalizeArabicWord(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[ؤئ]/g, 'ء')
    .replace(/ة/g, 'ه')
    .replace(/[^\u0621-\u064A\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanWordTafseerText(raw: string): string {
  return raw.replace(/`+/g, '').trim();
}

/**
 * Looks up a word or ayah entry inside Mubin's `quran-words` dataset.
 * Falls back to the ayah entry when word position is absent or unmapped.
 */
export function selectQuranWordsEntry(
  map: WordTafseerMap | null,
  surah: number,
  aya: number,
  wordPosition?: number | null,
  mode: 'word' | 'ayah' = 'word',
): {
  text?: string;
  paragraphs: string[];
  isFallbackAyah: boolean;
} | null {
  if (!map) return null;
  const verseKey = `${surah}:${aya}`;

  if (mode === 'word' && wordPosition && wordPosition > 0) {
    const wordEntry = map[`${verseKey}:${wordPosition}`];
    if (wordEntry?.tafseer) {
      return {
        text: wordEntry.text,
        paragraphs: parseTafseerParagraphs(
          cleanWordTafseerText(wordEntry.tafseer),
        ),
        isFallbackAyah: false,
      };
    }
  }

  const verseEntry = map[verseKey];
  if (verseEntry?.tafseer) {
    return {
      paragraphs: parseTafseerParagraphs(
        cleanWordTafseerText(verseEntry.tafseer),
      ),
      isFallbackAyah: mode === 'word',
    };
  }

  return null;
}

/**
 * Filters ayah-level paragraphs (such as `earab` `(الكلمة) ...` or `maany`
 * `الكلمة : ...`) down to those matching the tapped Arabic word, falling back
 * to all paragraphs when no direct word match is found.
 */
export function extractWordParagraphs(
  paragraphs: string[],
  wordText?: string,
): string[] {
  if (!wordText || paragraphs.length <= 1) return paragraphs;
  const target = normalizeArabicWord(wordText);
  if (!target) return paragraphs;

  const headwordMatches = paragraphs.filter((p) => {
    const parenMatch = p.match(/^\s*\(([^)]+)\)/);
    if (parenMatch) {
      const head = normalizeArabicWord(parenMatch[1]);
      if (head === target || head.includes(target) || target.includes(head)) {
        return true;
      }
    }
    const colonMatch = p.match(/^\s*([^:]+):/);
    if (colonMatch) {
      const head = normalizeArabicWord(colonMatch[1]);
      if (head === target || head.includes(target)) {
        return true;
      }
    }
    return false;
  });

  if (headwordMatches.length > 0) {
    return headwordMatches;
  }

  const bodyMatches = paragraphs.filter((p) =>
    normalizeArabicWord(p).includes(target),
  );
  return bodyMatches.length > 0 ? bodyMatches : paragraphs;
}

/**
 * Custom hook returning normalized plain-text paragraphs for a specific surah and aya.
 */
export function useTafseerParagraphs({
  tafseerData,
  surah,
  aya,
}: UseFormattedTafseerParams): string[] {
  return useMemo(() => {
    const ayaTafseer = tafseerData?.find(
      (t) => t.sura === surah && t.aya === aya,
    );
    return parseTafseerParagraphs(ayaTafseer?.text);
  }, [tafseerData, surah, aya]);
}

/**
 * Custom hook to find and format Tafseer text for a specific aya and surah.
 * It replicates the logic for determining the display string for tafseer content.
 *
 * @param tafseerData - The array of TafseerAya objects, or null if data is not yet loaded.
 * @param surah - The surah number.
 * @param aya - The aya number.
 * @returns The HTML string for the Tafseer text, or a default message if not found or data is null.
 */
export function useTafseerContent({
  tafseerData,
  surah,
  aya,
}: UseFormattedTafseerParams): string {
  const ayaTafseer = tafseerData?.find(
    (t) => t.sura === surah && t.aya === aya,
  );

  let tafseerText = '';
  if (!ayaTafseer?.text || ayaTafseer?.text === '<p></p>') {
    tafseerText = '<p>لا يوجد تفسير.</p>';
  } else {
    // If !ayaTafseer?.text is false, ayaTafseer and ayaTafseer.text are guaranteed to be defined.
    tafseerText = `<div>${ayaTafseer.text}</div>`;
  }
  return tafseerText;
}

/**
 * Custom hook to check if Tafseer text is available for a specific aya and surah.
 *
 * @param tafseerData - The array of TafseerAya objects, or null if data is not yet loaded.
 * @param surah - The surah number.
 * @param aya - The aya number.
 * @returns `true` if no Tafseer text is found or if the text is empty, `false` otherwise.
 */
export function hasNoTafseerContent({
  tafseerData,
  surah,
  aya,
}: UseFormattedTafseerParams): boolean {
  const ayaTafseer = tafseerData?.find(
    (t) => t.sura === surah && t.aya === aya,
  );

  if (
    !ayaTafseer?.text ||
    ayaTafseer.text.trim() === '' ||
    ayaTafseer.text === '<p></p>'
  ) {
    return true; // No tafseer content
  }
  return false; // Tafseer content exists
}
