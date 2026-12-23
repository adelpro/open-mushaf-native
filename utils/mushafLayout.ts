import { type MushafLayout, setDataBaseUrl } from 'open-quran-view/core';
import { getFirstVerseOfPage } from 'open-quran-view/view/rn';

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
  /** Tall single-page panes (phone portrait) fill the full pane height. */
  fillHeight?: boolean;
}

export function getPageSizingProps(
  _page: number,
  options: PageSizingOptions = {},
): {
  ratio: number | false;
  verticalPadding: number;
} {
  // Tall panes are narrower than the printed 0.7 page, so keeping 0.7 leaves
  // blank bands above and below. Fill the pane height instead; wide panes
  // (spread/landscape/tablet) stay on the printed 0.7 aspect.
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
      void getFirstVerseOfPage(page, layout).catch(() => undefined);
    }
  }
}
