import { type MushafLayout, setDataBaseUrl } from 'open-quran-view/core';
import { prefetchPage } from 'open-quran-view/view/rn';

import { getMushafEdition } from '@/constants/riwayas';
import { type SelectedMushafRiwaya } from '@/types/riwaya';

/**
 * Maps an app riwaya/edition selection to its `open-quran-view` MushafLayout ID.
 * Legacy edition IDs (`qalon-kfqc`, `douri-kfqc`, `shubah-kfqc`) are aliased
 * in `getMushafEdition`; unknown values fall back to `hafs-tanzil-unicode`.
 */
export function resolveMushafLayout(
  riwaya: SelectedMushafRiwaya | undefined,
): MushafLayout {
  return getMushafEdition(riwaya).layout;
}

export function configureOpenQuranDataSource(): void {
  const customCdn =
    typeof process !== 'undefined'
      ? process.env?.EXPO_PUBLIC_QURAN_DATA_CDN
      : undefined;
  if (customCdn) {
    setDataBaseUrl(customCdn);
  }
}

export interface PageSizingOptions {
  /** Fill the available pane instead of the printed 0.7 box. */
  fillHeight?: boolean;
}

export function getPageSizingProps(
  _page: number,
  options: PageSizingOptions = {},
): {
  ratio: number | false;
  verticalPadding: number;
} {
  // Tall panes fill the available box (ratio: false); wide panes keep the
  // printed 0.7 ratio at full pane width and scroll vertically inside the pane.
  // The 0.7 fallback also covers unmeasured/pending panes.
  if (options.fillHeight) {
    return { ratio: false, verticalPadding: 0.05 };
  }
  return { ratio: 0.7, verticalPadding: 0.05 };
}

export function prefetchAdjacentPages(
  layout: MushafLayout,
  currentPage: number,
  totalPages: number,
): void {
  const offsets = [-2, -1, 1, 2];
  for (const offset of offsets) {
    const page = currentPage + offset;
    if (page >= 1 && page <= totalPages) {
      // Warm the RN view bundle's own pageCache/archiveCache (not open-quran-view/core's
      // separate HTTP cache) so OpenQuranViewRN renders adjacent pages immediately.
      void prefetchPage(layout, page).catch(() => undefined);
    }
  }
}
