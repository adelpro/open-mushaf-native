export const MUSHAF_PAGE_RATIO = 0.7;
export const MUSHAF_VERTICAL_PADDING = 0.05;

export interface MushafPageBox {
  width: number;
  height: number;
}

export type MushafPageRatio = number | false;

/**
 * True when the pane is taller than the printed 0.7 page aspect, so fitting
 * the printed ratio would leave large blank bands above and below the page.
 * These panes fill the available height/width (ratio: false) instead.
 */
export function shouldFillMushafHeight(
  paneWidth: number,
  paneHeight: number,
  ratio: number = MUSHAF_PAGE_RATIO,
): boolean {
  return paneWidth > 0 && paneHeight > 0 && paneWidth / paneHeight < ratio;
}

/**
 * True for landscape panes (wider than tall). Sizing the page from the pane
 * height would leave it a narrow column, so the page fills the pane width at
 * the printed 0.7 ratio and scrolls vertically inside the pane instead.
 */
export function shouldScrollMushafVertically(
  paneWidth: number,
  paneHeight: number,
): boolean {
  return paneWidth > 0 && paneHeight > 0 && paneWidth > paneHeight;
}

/**
 * open-quran-view (fit="height", ratio=0.7) draws a 0.7-aspect page centred in
 * its container: width = min(paneWidth, paneHeight * ratio). With ratio: false
 * the page fills the pane instead.
 */
export function getMushafPageBox(
  paneWidth: number,
  paneHeight: number,
  ratio: MushafPageRatio = MUSHAF_PAGE_RATIO,
): MushafPageBox {
  if (ratio === false) {
    return { width: paneWidth, height: paneHeight };
  }
  const width = Math.min(paneWidth, paneHeight * ratio);
  return { width, height: width / ratio };
}

/**
 * Largest uniform scale of the page about the pane centre that keeps the
 * padded 15-line grid (verticalPadding top and bottom) inside the pane.
 */
export function getMaxSafeTextScale(
  paneWidth: number,
  paneHeight: number,
  ratio: MushafPageRatio = MUSHAF_PAGE_RATIO,
  verticalPadding: number = MUSHAF_VERTICAL_PADDING,
): number {
  const page = getMushafPageBox(paneWidth, paneHeight, ratio);
  const verticalHalfExtent = Math.max(
    0.0001,
    (0.5 - verticalPadding) * page.height,
  );
  return paneHeight / 2 / verticalHalfExtent;
}

export function clampMushafTextScale(
  scale: number,
  paneWidth: number,
  paneHeight: number,
  ratio: MushafPageRatio = MUSHAF_PAGE_RATIO,
  verticalPadding: number = MUSHAF_VERTICAL_PADDING,
): number {
  if (!(paneWidth > 0 && paneHeight > 0)) return scale;
  return Math.min(
    scale,
    getMaxSafeTextScale(paneWidth, paneHeight, ratio, verticalPadding),
  );
}

/**
 * A spread pairs pages at the same line height. Each page's fitScale is
 * measured from its own widest line, so return the smaller scale once every
 * page in the group has reported one. Single-page groups are left untouched.
 */
export function getSharedFitScale(
  pages: readonly number[],
  scales: Readonly<Record<number, number>>,
): number | undefined {
  if (pages.length < 2) return undefined;
  let shared = Infinity;
  for (const page of pages) {
    const scale = scales[page];
    if (typeof scale !== 'number' || !Number.isFinite(scale)) return undefined;
    shared = Math.min(shared, scale);
  }
  return Number.isFinite(shared) ? shared : undefined;
}
