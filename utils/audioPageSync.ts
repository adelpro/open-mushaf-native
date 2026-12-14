export type VerseRef = {
  surah: number;
  verse: number;
};

export type PageVerseAnchor = {
  surah: number;
  verse: number;
  wordPosition: number;
};

export type PageVerseBounds = {
  start: PageVerseAnchor;
  nextStart: PageVerseAnchor | null;
};

/**
 * Compares two `(surah, verse)` references in Quran order.
 */
export function compareVerse(a: VerseRef, b: VerseRef): number {
  if (a.surah !== b.surah) {
    return a.surah - b.surah;
  }
  return a.verse - b.verse;
}

/**
 * Checks whether `verse` appears on a page defined by its first verse (`start`)
 * and the next page's first verse (`nextStart`).
 */
export function isVerseInPageBounds(
  verse: VerseRef,
  bounds: PageVerseBounds | null | undefined,
): boolean {
  if (!bounds) return false;
  if (compareVerse(verse, bounds.start) < 0) return false;
  if (!bounds.nextStart) return true;
  if (bounds.nextStart.wordPosition > 1) {
    return compareVerse(verse, bounds.nextStart) <= 0;
  }
  return compareVerse(verse, bounds.nextStart) < 0;
}

/**
 * Finds the page containing `verse` using layout-native `getPageStart` lookups,
 * preferring `currentPage` and `currentPage + 1` before binary-searching.
 */
export async function findPageForVerse(
  verse: VerseRef,
  currentPage: number,
  totalPages: number,
  getPageStart: (page: number) => Promise<PageVerseAnchor | null>,
): Promise<number | null> {
  if (totalPages < 1) return null;

  const clampedCurrent = Math.min(Math.max(1, currentPage), totalPages);
  const currentStart = await getPageStart(clampedCurrent);
  const nextStart =
    clampedCurrent < totalPages ? await getPageStart(clampedCurrent + 1) : null;

  if (
    currentStart &&
    isVerseInPageBounds(verse, { start: currentStart, nextStart })
  ) {
    return clampedCurrent;
  }

  if (clampedCurrent < totalPages && nextStart) {
    const nextNextStart =
      clampedCurrent + 2 <= totalPages
        ? await getPageStart(clampedCurrent + 2)
        : null;
    if (
      isVerseInPageBounds(verse, {
        start: nextStart,
        nextStart: nextNextStart,
      })
    ) {
      return clampedCurrent + 1;
    }
  }

  let lo = 1;
  let hi = totalPages;
  let candidate: number | null = null;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const anchor = await getPageStart(mid);
    if (!anchor) {
      break;
    }
    const cmp = compareVerse(anchor, verse);
    if (cmp < 0 || (cmp === 0 && anchor.wordPosition <= 1)) {
      candidate = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  return candidate;
}

let pendingAutoTurn: { page: number; timestampMs: number } | null = null;

/**
 * Marks `page` as having been navigated to by automatic audio page-turn so
 * `AudioMiniPlayer` does not treat it as a manual page swipe and restart playback.
 */
export function markAutoTurnedPage(page: number): void {
  pendingAutoTurn = { page, timestampMs: Date.now() };
}

/**
 * Consumes a pending automatic page-turn marker for `page` if present and fresh.
 */
export function consumeAutoTurnedPage(page: number, maxAgeMs = 3000): boolean {
  if (!pendingAutoTurn) return false;
  const { page: markedPage, timestampMs } = pendingAutoTurn;
  pendingAutoTurn = null;
  return markedPage === page && Date.now() - timestampMs <= maxAgeMs;
}

/**
 * Clears any pending automatic page-turn marker (primarily for tests).
 */
export function resetAutoTurnedPage(): void {
  pendingAutoTurn = null;
}
