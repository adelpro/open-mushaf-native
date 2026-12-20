export type BookViewMode = 'single' | 'double' | 'tafseer';

export const DEFAULT_BOOK_VIEW_MODE: BookViewMode = 'double';

export const BOOK_VIEW_MODES: readonly BookViewMode[] = [
  'single',
  'double',
  'tafseer',
];

export const BOOK_VIEW_LABELS: readonly string[] = [
  'صفحة واحدة',
  'صفحتان',
  'مصحف + تفسير',
];

export interface PageAyahRef {
  surah: number;
  aya: number;
}

export function getBookViewModeIndex(mode: BookViewMode): number {
  const index = BOOK_VIEW_MODES.indexOf(mode);
  return index >= 0 ? index : 1;
}

export function getBookViewModeByIndex(index: number): BookViewMode {
  return BOOK_VIEW_MODES[index] ?? DEFAULT_BOOK_VIEW_MODE;
}

export function resolveEffectiveBookView(
  preferred: BookViewMode,
  isWideSpreadCapable: boolean,
): BookViewMode {
  if (!isWideSpreadCapable) {
    return 'single';
  }
  return BOOK_VIEW_MODES.includes(preferred)
    ? preferred
    : DEFAULT_BOOK_VIEW_MODE;
}

/**
 * Extracts unique `{ surah, aya }` references appearing on a 1-based Mushaf page,
 * preserving reading order while safely ignoring out-of-bounds page indices.
 */
export function getPageAyahs(
  ayaData: readonly (readonly (readonly [number, number, number, number])[])[],
  pageNumber: number,
): PageAyahRef[] {
  const pageIndex = Math.floor(pageNumber) - 1;
  if (pageIndex < 0 || pageIndex >= ayaData.length) {
    return [];
  }

  const pageEntries = ayaData[pageIndex];
  if (!pageEntries || pageEntries.length === 0) {
    return [];
  }

  const seen = new Set<string>();
  const result: PageAyahRef[] = [];

  for (const entry of pageEntries) {
    const surah = entry[0];
    const aya = entry[1];
    if (!Number.isFinite(surah) || !Number.isFinite(aya)) {
      continue;
    }
    const key = `${surah}:${aya}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push({ surah, aya });
  }

  return result;
}
