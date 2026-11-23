/**
 * Read-only aggregator over the persisted `downloadedRiwayat` and
 * `downloadedTafseers` MMKV atoms. Lets a consumer (riwaya selector,
 * tafseer popup, downloads page, seg­mented-control annotation)
 * answer "is this thing available offline?" + "how many of N total?"
 * without subscribing to both atoms in two places.
 *
 * No new state — derives everything from the existing MMKV-backed
 * Jotai atoms so updates flow the same path as before.
 */

import { useMemo } from 'react';

import { RIWAYAT_LIST } from '@/constants/riwayas';
import { TafseerKey } from '@/constants/TafseerCdn';
import { Riwaya } from '@/types';
import { riwayaTotalPages } from '@/utils/downloads';

import { useCacheIndex } from './useCacheIndex';

export interface DownloadStatus {
  riwayaIsDownloaded: (riwaya: Riwaya) => boolean;
  tafseerIsDownloaded: (key: TafseerKey) => boolean;
  riwayaCount: number;
  tafseerCount: number;
  downloadedRiwayaList: Riwaya[];
  downloadedTafseerList: TafseerKey[];
}

export function useDownloadStatus(): DownloadStatus {
  const index = useCacheIndex();

  return useMemo<DownloadStatus>(() => {
    const riwayaSet = RIWAYAT_LIST.filter(
      (riwaya) =>
        (index.pages[riwaya]?.length ?? 0) === riwayaTotalPages(riwaya),
    );
    const tafseerSet = [...index.tafseers];
    const riwayaSetNorm = new Set<Riwaya>(riwayaSet);
    const tafseerSetNorm = new Set<TafseerKey>(tafseerSet);
    return {
      riwayaIsDownloaded: (r: Riwaya) => riwayaSetNorm.has(r),
      tafseerIsDownloaded: (k: TafseerKey) => tafseerSetNorm.has(k),
      riwayaCount: riwayaSet.length,
      tafseerCount: tafseerSet.length,
      downloadedRiwayaList: riwayaSet,
      downloadedTafseerList: tafseerSet,
    };
  }, [index]);
}
