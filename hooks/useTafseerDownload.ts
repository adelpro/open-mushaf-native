/**
 * Hook for managing a single tafseer offline download at a time. Mirrors
 * `useMushafDownload` but operates on one `TafseerKey` (each tafseer
 * JSON is one file (up to about 36 MB) instead of 604 small files, so there's no
 * loop — just one fetch + persist).
 *
 *   const { startTafseer, cancel, isBusy, progress } = useTafseerDownload();
 *   await startTafseer('muyassar');
 *
 * The hook writes through the `downloadProgressAtom` shared with
 * `useMushafDownload`, so a single progress overlay on the settings
 * page can show both kinds of in-flight work.
 *
 * Phase 3 implementation. Cancel is honored via `AbortSignal` so the
 * Cancel chip on the downloads UI actually kills the in-flight fetch
 * (not just stops new work).
 */

import { useCallback, useMemo } from 'react';

import { useAtom } from 'jotai';

import { TafseerKey } from '@/constants/TafseerCdn';
import { deleteTafseer } from '@/utils/downloads';
import { getCacheIndex } from '@/utils/downloads/cacheState';
import {
  acquireDownload,
  cancelDownload,
  isDownloadCancelled,
  releaseDownload,
  throwIfAborted,
} from '@/utils/downloads/coordinator';
import { ensureTafseerCached as downloadTafseer } from '@/utils/downloads/ensure';
import { DownloadProgress, resourceKeyOf } from '@/utils/downloads/types';

// The download progress atom is owned by useMushafDownload; consumers
// can import `downloadProgressAtom` / `useDownloadProgress` from
// `@/hooks` (they're re-exported via the hooks barrel).
import { downloadProgressAtom } from './useMushafDownload';

// -- the hook --------------------------------------------------------
export function useTafseerDownload() {
  const [progressMap, setProgressMap] = useAtom(downloadProgressAtom);

  const isBusy = useMemo(
    () =>
      Object.values(progressMap).some(
        (p) => p.status === 'downloading' || p.status === 'queued',
      ),
    [progressMap],
  );

  const cancel = useCallback(() => {
    cancelDownload();
  }, []);

  const startTafseer = useCallback(
    async (key: TafseerKey): Promise<void> => {
      const id = resourceKeyOf({ kind: 'tafseer', key });
      const abort = acquireDownload();
      setProgressMap((prev) => ({
        ...prev,
        [id]: { downloaded: 0, total: 1, status: 'queued' },
      }));
      try {
        setProgressMap((prev) => ({
          ...prev,
          [id]: { downloaded: 0, total: 1, status: 'downloading' },
        }));

        throwIfAborted(abort.signal);
        const result = await downloadTafseer(key, abort.signal);
        if (result.bytes <= 0) throw new Error('Tafseer persistence failed');
        throwIfAborted(abort.signal);
        setProgressMap((prev) => ({ ...prev, [id]: completedProgress() }));
      } catch (err) {
        if (
          getCacheIndex().tafseers.includes(key) &&
          isDownloadCancelled(abort.signal)
        ) {
          setProgressMap((prev) => ({
            ...prev,
            [id]: { downloaded: 1, total: 1, status: 'done' },
          }));
          throw err;
        }
        if (isDownloadCancelled(abort.signal)) {
          setProgressMap((prev) => ({
            ...prev,
            [id]: { downloaded: 0, total: 1, status: 'cancelled' },
          }));
          throwIfAborted(abort.signal);
        }
        setProgressMap((prev) => ({
          ...prev,
          [id]: {
            downloaded: 0,
            total: 1,
            status: 'error',
            error: err instanceof Error ? err.message : String(err),
          },
        }));
        throw err;
      } finally {
        releaseDownload(abort);
      }
    },
    [setProgressMap],
  );

  return {
    startTafseer,
    cancel,
    isBusy,
    progress: progressMap,
    deleteTafseer: useCallback((key: TafseerKey) => deleteTafseer(key), []),
  };
}

function completedProgress(): DownloadProgress {
  return { downloaded: 1, total: 1, status: 'done' };
}
