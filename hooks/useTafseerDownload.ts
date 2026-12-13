/**
 * Hook for managing a single tafseer offline download at a time.
 */

import { useCallback, useMemo, useRef } from 'react';

import { useAtom } from 'jotai/react';

import { TafseerKey } from '@/constants/TafseerCdn';
import {
  deleteTafseer,
  downloadTafseer,
  isTafseerCached,
} from '@/utils/downloads';
import { DownloadProgress, resourceKeyOf } from '@/utils/downloads/types';

import { downloadProgressAtom } from './useMushafDownload';

export function useTafseerDownload() {
  const [progressMap, setProgressMap] = useAtom(downloadProgressAtom);
  const abortRef = useRef<AbortController | null>(null);

  const isBusy = useMemo(
    () =>
      Object.values(progressMap).some(
        (p) => p?.status === 'downloading' || p?.status === 'queued',
      ),
    [progressMap],
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const startTafseer = useCallback(
    async (key: TafseerKey): Promise<void> => {
      if (abortRef.current) {
        throw new Error('تنزيل آخر قيد التقدم بالفعل.');
      }
      const id = resourceKeyOf({ kind: 'tafseer', key });
      const abort = new AbortController();
      abortRef.current = abort;

      if (await isTafseerCached(key)) {
        setProgressMap((prev) => ({
          ...prev,
          [id]: { downloaded: 1, total: 1, status: 'done' },
        }));
        return;
      }

      setProgressMap((prev) => ({
        ...prev,
        [id]: { downloaded: 0, total: 1, status: 'downloading' },
      }));

      try {
        if (abort.signal.aborted) {
          setProgressMap((prev) => ({
            ...prev,
            [id]: { downloaded: 0, total: 1, status: 'cancelled' },
          }));
          return;
        }
        await downloadTafseer(key, abort.signal);
        if (abort.signal.aborted) {
          setProgressMap((prev) => ({
            ...prev,
            [id]: { downloaded: 0, total: 1, status: 'cancelled' },
          }));
          return;
        }
        const final: DownloadProgress = {
          downloaded: 1,
          total: 1,
          status: 'done',
        };
        setProgressMap((prev) => ({ ...prev, [id]: final }));
      } catch (err) {
        if (abort.signal.aborted) {
          setProgressMap((prev) => ({
            ...prev,
            [id]: { downloaded: 0, total: 1, status: 'cancelled' },
          }));
          return;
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
        abortRef.current = null;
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
