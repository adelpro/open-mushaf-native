import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { useFocusEffect } from 'expo-router';

import { RiwayaRow, TafseerRow } from '@/components/downloads/DownloadCards';
import { RIWAYAT_LIST } from '@/constants';
import { TAFSEERS_LIST } from '@/constants/TafseerCdn';
import { useDownloadProgress } from '@/hooks';
import { useCacheIndex } from '@/hooks/useCacheIndex';
import { useDownloadStatus } from '@/hooks/useDownloadStatus';
import {
  getMushafRiwayaDirSizeBytes,
  getStorageSnapshot,
  getTafseerFileSizeBytes,
  riwayaEstimatedBytes,
  riwayaTotalPages,
} from '@/utils/downloads';
import { getCacheIndex } from '@/utils/downloads/cacheState';

const RIWAYAS = RIWAYAT_LIST;
const TAFSEER_KEYS = TAFSEERS_LIST;
export function useDownloadStorage() {
  const index = useCacheIndex();
  const {
    downloadedRiwayaList: downloaded,
    downloadedTafseerList: downloadedTafseersList,
  } = useDownloadStatus();
  const progressMap = useDownloadProgress();
  const [rows, setRows] = useState<RiwayaRow[]>([]);
  const [tafseerRows, setTafseerRows] = useState<TafseerRow[]>([]);
  const [totalBytes, setTotalBytes] = useState(0);
  const [quotaBytes, setQuotaBytes] = useState<number | null>(null);
  const refreshGeneration = useRef(0);
  const scanSizes = useCallback(async () => {
    const generation = ++refreshGeneration.current;
    const nextRiwayas: RiwayaRow[] = await Promise.all(
      RIWAYAS.map(async (riwaya) => ({
        riwaya,
        pagesDownloaded: getCacheIndex().pages[riwaya]?.length ?? 0,
        pagesTotal: riwayaTotalPages(riwaya),
        bytes: await getMushafRiwayaDirSizeBytes(riwaya),
        estimatedBytes: riwayaEstimatedBytes(riwaya),
      })),
    );
    const nextTafseers: TafseerRow[] = await Promise.all(
      TAFSEER_KEYS.map(async (key) => ({
        key,
        cached: getCacheIndex().tafseers.includes(key),
        bytes: await getTafseerFileSizeBytes(key),
      })),
    );
    const snap = await getStorageSnapshot();
    if (generation !== refreshGeneration.current) return;
    setRows(nextRiwayas);
    setTafseerRows(nextTafseers);
    setTotalBytes(snap.totalBytes);
    const quota = await readStorageQuota();
    if (generation === refreshGeneration.current && quota !== undefined)
      setQuotaBytes(quota);
  }, []);

  const running = useRef<Promise<void> | null>(null);
  const dirty = useRef(false);
  const refreshSizes = useCallback((): Promise<void> => {
    dirty.current = true;
    if (running.current) return running.current;
    const hasPendingRefresh = (): boolean => dirty.current;
    const operation = (async () => {
      do {
        dirty.current = false;
        await scanSizes();
      } while (hasPendingRefresh());
    })();
    running.current = operation;
    void operation
      .finally(() => {
        running.current = null;
      })
      .catch(() => {});
    return operation;
  }, [scanSizes]);

  const quotaFraction =
    quotaBytes && quotaBytes > 0 ? Math.min(1, totalBytes / quotaBytes) : 0;

  // Refresh on focus so deltas (delete / finish) reflect immediately.
  useFocusEffect(
    useCallback(() => {
      void refreshSizes().catch(() => {});
      return () => {
        refreshGeneration.current++;
      };
    }, [refreshSizes]),
  );

  // Depend on lifecycle transitions, not every page progress update.
  const lifecycle = Object.entries(progressMap)
    .map(([key, value]) => key + ':' + value.status)
    .join('|');
  useEffect(() => {
    const timer = setTimeout(() => {
      void refreshSizes().catch(() => {});
    }, 300);
    return () => {
      clearTimeout(timer);
    };
  }, [lifecycle, index, refreshSizes]);

  return {
    downloaded,
    downloadedTafseersList,
    progressMap,
    rows: rows.map((row) => ({
      ...row,
      pagesDownloaded: index.pages[row.riwaya]?.length ?? 0,
    })),
    tafseerRows: tafseerRows.map((row) => ({
      ...row,
      cached: index.tafseers.includes(row.key),
    })),
    totalBytes,
    quotaBytes,
    quotaFraction,
    refreshSizes,
  };
}

async function readStorageQuota(): Promise<number | null | undefined> {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined')
    return undefined;
  const storage = (
    navigator as unknown as {
      storage?: { estimate?: () => Promise<StorageEstimate> };
    }
  ).storage;
  if (typeof storage?.estimate !== 'function') return undefined;
  try {
    const estimate = await storage.estimate();
    return typeof estimate.quota === 'number' ? estimate.quota : null;
  } catch {
    return undefined;
  }
}
