/**
 * Hook for managing concurrent tafseer offline downloads with per-key cancellation.
 */

import { useCallback, useMemo, useRef } from 'react';

import { atom } from 'jotai';
import { useAtom, useAtomValue } from 'jotai/react';

import { TafseerKey } from '@/constants/TafseerCdn';
import {
  deleteTafseer,
  downloadTafseer,
  isTafseerCached,
} from '@/utils/downloads';
import {
  DownloadProgress,
  ProgressMap,
  resourceKeyOf,
} from '@/utils/downloads/types';

export type TafseerDownloadOutcome =
  'completed' | 'cancelled' | 'already-running';

export const downloadProgressAtom = atom<ProgressMap>({});

/** Lightweight read-only accessor for active download progress. */
export function useDownloadProgress(): ProgressMap {
  return useAtomValue(downloadProgressAtom);
}

export function useTafseerDownload() {
  const [progressMap, setProgressMap] = useAtom(downloadProgressAtom);
  const abortControllersRef = useRef<Map<TafseerKey, AbortController>>(
    new Map(),
  );

  const isBusy = useMemo(
    () =>
      Object.values(progressMap).some(
        (p) => p?.status === 'downloading' || p?.status === 'queued',
      ),
    [progressMap],
  );

  const cancel = useCallback((key?: TafseerKey) => {
    if (key) {
      abortControllersRef.current.get(key)?.abort();
      return;
    }
    for (const controller of abortControllersRef.current.values()) {
      controller.abort();
    }
  }, []);

  const startTafseer = useCallback(
    async (key: TafseerKey): Promise<TafseerDownloadOutcome> => {
      if (abortControllersRef.current.has(key)) {
        return 'already-running';
      }

      const id = resourceKeyOf({ kind: 'tafseer', key });

      if (await isTafseerCached(key)) {
        setProgressMap((prev) => ({
          ...prev,
          [id]: { downloaded: 1, total: 1, status: 'done' },
        }));
        return 'completed';
      }

      // Re-check after awaiting cache probe in case another tap started this key.
      if (abortControllersRef.current.has(key)) {
        return 'already-running';
      }

      const abort = new AbortController();
      abortControllersRef.current.set(key, abort);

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
          return 'cancelled';
        }
        await downloadTafseer(key, abort.signal);
        if (abort.signal.aborted) {
          setProgressMap((prev) => ({
            ...prev,
            [id]: { downloaded: 0, total: 1, status: 'cancelled' },
          }));
          return 'cancelled';
        }
        const final: DownloadProgress = {
          downloaded: 1,
          total: 1,
          status: 'done',
        };
        setProgressMap((prev) => ({ ...prev, [id]: final }));
        return 'completed';
      } catch (err) {
        if (abort.signal.aborted) {
          setProgressMap((prev) => ({
            ...prev,
            [id]: { downloaded: 0, total: 1, status: 'cancelled' },
          }));
          return 'cancelled';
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
        if (abortControllersRef.current.get(key) === abort) {
          abortControllersRef.current.delete(key);
        }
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
