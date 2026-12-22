/**
 * Read-only aggregator over the persisted `downloadedTafseers` MMKV atom.
 */

import { useMemo } from 'react';

import { useAtomValue } from 'jotai';

import { TafseerKey } from '@/constants/TafseerCdn';
import { downloadedTafseers } from '@/jotai/atoms';

export interface DownloadStatus {
  tafseerIsDownloaded: (key: TafseerKey) => boolean;
  tafseerCount: number;
  downloadedTafseerList: TafseerKey[];
}

export function useDownloadStatus(): DownloadStatus {
  const tafseerSet = useAtomValue(downloadedTafseers);

  return useMemo<DownloadStatus>(() => {
    const tafseerSetNorm = new Set<TafseerKey>(tafseerSet);
    return {
      tafseerIsDownloaded: (k: TafseerKey) => tafseerSetNorm.has(k),
      tafseerCount: tafseerSet.length,
      downloadedTafseerList: tafseerSet,
    };
  }, [tafseerSet]);
}
