import {
  loadPage,
  type MushafLayout,
  setDataBaseUrl,
} from 'open-quran-view/core';

import { type Riwaya } from '@/types/riwaya';

export function resolveMushafLayout(riwaya: Riwaya | undefined): MushafLayout {
  switch (riwaya) {
    case 'warsh':
      return 'warsh-azraq-qud-unicode';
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

export function getPageSizingProps(page: number): {
  ratio: boolean;
  verticalPadding?: number;
} {
  if (page >= 3) {
    return { ratio: false, verticalPadding: 0.015 };
  }
  return { ratio: true };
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
