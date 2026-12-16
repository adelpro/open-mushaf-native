export const MUSHAF_PAGE_RATIO = 0.7;
export const MUSHAF_VERTICAL_PADDING = 0.05;

export interface MushafPageBox {
  width: number;
  height: number;
}

/**
 * open-quran-view (fit="height", ratio=0.7) draws a 0.7-aspect page centred in
 * its container: width = min(paneWidth, paneHeight * ratio).
 */
export function getMushafPageBox(
  paneWidth: number,
  paneHeight: number,
  ratio: number = MUSHAF_PAGE_RATIO,
): MushafPageBox {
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
  ratio: number = MUSHAF_PAGE_RATIO,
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
  ratio: number = MUSHAF_PAGE_RATIO,
  verticalPadding: number = MUSHAF_VERTICAL_PADDING,
): number {
  if (!(paneWidth > 0 && paneHeight > 0)) return scale;
  return Math.min(
    scale,
    getMaxSafeTextScale(paneWidth, paneHeight, ratio, verticalPadding),
  );
}
