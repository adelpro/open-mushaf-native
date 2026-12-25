import { type BookViewMode } from './bookView';
import { MUSHAF_PAGE_RATIO, shouldFillMushafHeight } from './mushafScale';
import { type PageFitMode } from './pageFitMode';
import { getSpreadPages } from './spreadLayout';

/**
 * Resolves the lowest (topmost) viewable item index reported by a virtualized
 * list (FlashList/FlatList).
 *
 * @param viewableItems - Items reported by `onViewableItemsChanged`.
 * @returns The 0-based index of the primary visible row, or `null` when no
 * item has a valid index.
 */
export function resolvePrimaryVisibleRowIndex(
  viewableItems: readonly { index: number | null | undefined }[],
): number | null {
  let primaryIndex: number | null = null;

  for (const item of viewableItems) {
    if (item.index === null || item.index === undefined) continue;
    if (primaryIndex === null || item.index < primaryIndex) {
      primaryIndex = item.index;
    }
  }

  return primaryIndex;
}

/**
 * Resolves the primary visible page from a list of viewable items reported
 * by a virtualized list (FlashList/FlatList).
 *
 * The rule is intentionally stable: the primary page is the viewable item
 * with the lowest index (i.e. the topmost item on screen). Indexes are
 * 0-based, so the returned page is `index + 1`.
 *
 * @param viewableItems - Items reported by `onViewableItemsChanged`.
 * @returns The 1-based page number of the primary visible page, or `null`
 * when no viewable item has a valid index.
 */
export function resolvePrimaryVisiblePage(
  viewableItems: readonly { index: number | null | undefined }[],
): number | null {
  const primaryIndex = resolvePrimaryVisibleRowIndex(viewableItems);
  return primaryIndex === null ? null : primaryIndex + 1;
}

export interface VerticalRow {
  index: number;
  pages: readonly number[];
}

export const VERTICAL_SPINE_WIDTH = 1;

/**
 * Number of scroll rows in vertical reading mode. Single-page and tafseer
 * layouts use one row per Mushaf page; double-page spreads pair two pages per
 * row using the same pairing as horizontal book view.
 */
export function getVerticalRowCount(
  totalPages: number,
  bookViewMode: BookViewMode,
): number {
  const total = Math.max(0, Math.floor(totalPages));
  if (bookViewMode === 'double') return Math.ceil(total / 2);
  return total;
}

/**
 * Mushaf pages rendered by a vertical row. Spread rows reuse
 * `getSpreadPages` so page pairing matches horizontal double-page mode:
 * the lower odd page is on the right and the next even page is on the left.
 */
export function getVerticalRowPages(
  rowIndex: number,
  bookViewMode: BookViewMode,
  totalPages: number,
): readonly number[] {
  if (
    rowIndex < 0 ||
    rowIndex >= getVerticalRowCount(totalPages, bookViewMode)
  ) {
    return [];
  }
  if (bookViewMode === 'double') {
    return getSpreadPages(rowIndex * 2 + 1, totalPages);
  }
  return [rowIndex + 1];
}

/**
 * Row index in vertical reading mode that contains the given Mushaf page.
 * Clamps out-of-range pages to the first/last valid page.
 */
export function getVerticalRowIndexForPage(
  page: number,
  bookViewMode: BookViewMode,
  totalPages: number,
): number {
  const safeTotal = Math.max(1, Math.floor(totalPages));
  const clamped = Math.max(1, Math.min(safeTotal, Math.floor(page) || 1));
  if (bookViewMode === 'double') {
    const rightPage = clamped % 2 === 1 ? clamped : clamped - 1;
    return Math.floor((rightPage - 1) / 2);
  }
  return clamped - 1;
}

export interface VerticalRowMetrics {
  rowHeight: number;
  paneWidth: number;
  paneCount: 1 | 2;
  fillHeight: boolean;
}

/**
 * Computes the fixed geometry shared by every row in vertical reading mode.
 *
 * - `width` fit: the Mushaf page fills the available pane width at the
 *   printed 0.7 ratio, so the row height follows that width.
 * - `height` fit: the row fills the viewport height; single pages stretch to
 *   fill tall panes, while double-page panes keep the printed 0.7 box.
 * - `tafseer` splits each row into a Mushaf pane and a companion Tafseer pane.
 */
export function getVerticalRowMetrics(
  listWidth: number,
  listHeight: number,
  bookViewMode: BookViewMode,
  pageFitMode: PageFitMode,
): VerticalRowMetrics {
  if (!(listWidth > 0 && listHeight > 0)) {
    return { rowHeight: 0, paneWidth: 0, paneCount: 1, fillHeight: false };
  }
  const paneCount: 1 | 2 =
    bookViewMode === 'double' || bookViewMode === 'tafseer' ? 2 : 1;
  const paneWidth =
    paneCount === 2
      ? Math.max(0, (listWidth - VERTICAL_SPINE_WIDTH) / 2)
      : listWidth;

  if (pageFitMode === 'width') {
    return {
      rowHeight: paneWidth / MUSHAF_PAGE_RATIO,
      paneWidth,
      paneCount,
      fillHeight: false,
    };
  }

  return {
    rowHeight: listHeight,
    paneWidth,
    paneCount,
    fillHeight:
      bookViewMode === 'double'
        ? true
        : shouldFillMushafHeight(paneWidth, listHeight),
  };
}

/**
 * Row index nearest the viewport centre for a given vertical scroll offset.
 * Works for rows shorter, equal to, or taller than the viewport and clamps to
 * the available row range.
 */
export function resolveVerticalRowForOffset(
  offset: number,
  viewportHeight: number,
  rowHeight: number,
  rowCount: number,
): number | null {
  if (!(rowHeight > 0) || !(viewportHeight > 0) || rowCount <= 0) return null;
  const center = offset + viewportHeight / 2;
  return Math.max(0, Math.min(rowCount - 1, Math.floor(center / rowHeight)));
}
