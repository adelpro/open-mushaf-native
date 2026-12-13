import { useMemo } from 'react';

import { TafseerAya } from '@/types';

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
