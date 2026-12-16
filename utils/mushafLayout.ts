import {
  loadPage,
  type MushafLayout,
  setDataBaseUrl,
} from 'open-quran-view/core';

import { type SelectedMushafRiwaya } from '@/types/riwaya';

/**
 * Maps an app riwaya/edition selection to an `open-quran-view` MushafLayout ID.
 * Note: `qalun`, `duri`, `susi`, `shubah`, and `bazzi` have `platforms.rn: false`
 * in `open-quran-view@1.0.0-rc.1`, so only the 4 RN-bundled layouts are exposed
 * interactively; any other value safely falls back to `hafs-tanzil-unicode`.
 */
export function resolveMushafLayout(
  riwaya: SelectedMushafRiwaya | undefined,
): MushafLayout {
  switch (riwaya) {
    case 'hafs-madani':
      return 'hafs-madani-unicode';
    case 'warsh':
      return 'warsh-azraq-qud-unicode';
    case 'warsh-madani':
      return 'warsh-azraq-madani-unicode';
    case 'hafs':
    default:
      return 'hafs-tanzil-unicode';
  }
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
      void loadPage(layout, page).catch(() => undefined);
    }
  }
}
