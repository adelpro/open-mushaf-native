/**
 * Hook + helpers for executing an offline mushaf download.
 */

import { useCallback, useMemo, useRef } from 'react';

import { atom, useAtom, useAtomValue } from 'jotai';

import { Riwaya } from '@/types';
import {
  downloadMushafPage,
  downloadTafseer,
  isMushafPageCached,
  readMushafPageFromDisk,
  riwayaTotalPages,
} from '@/utils/downloads';
import {
  DownloadProgress,
  ProgressMap,
  resourceKeyOf,
} from '@/utils/downloads/types';

/** Default in-flight fetches when downloading a riwaya. */
export const DEFAULT_CONCURRENCY = 8;

/** Per-page retry parameters. */
const RETRY_DELAY_MS = [200, 800];

export const downloadProgressAtom = atom<ProgressMap>({});

async function boundedMap<T, R>(
  items: readonly T[],
  concurrency: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const worker = async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await fn(items[idx], idx);
    }
  };
  const workers = Array.from({ length: concurrency }, () => worker());
  await Promise.all(workers);
  return results;
}

async function downloadWithRetry(
  riwaya: Riwaya,
  page: number,
  signal: AbortSignal,
  onRetry?: (attempt: number) => void,
): Promise<{ bytes: number }> {
  const maxAttempts = RETRY_DELAY_MS.length + 1;
  let lastError: unknown = null;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (signal.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    try {
      return await downloadMushafPage(riwaya, page, signal);
    } catch (err) {
      if (signal.aborted) throw err;
      lastError = err;
      if (attempt >= RETRY_DELAY_MS.length) break;
      const delay = RETRY_DELAY_MS[attempt] ?? 0;
      onRetry?.(attempt + 1);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error('Download failed after retries');
}

export function useMushafDownload(options?: { concurrency?: number }) {
  const concurrency = options?.concurrency ?? DEFAULT_CONCURRENCY;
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

  const startRiwaya = useCallback(
    async (riwaya: Riwaya): Promise<void> => {
      if (abortRef.current) {
        throw new Error('تنزيل آخر قيد التقدم بالفعل.');
      }
      const total = riwayaTotalPages(riwaya);
      const id = resourceKeyOf({ kind: 'mushaf', riwaya });
      const abort = new AbortController();
      abortRef.current = abort;

      const pending: number[] = [];
      for (let page = 1; page <= total; page++) {
        const cached = await isMushafPageCached(riwaya, page);
        if (!cached) pending.push(page);
      }

      setProgressMap((prev) => ({
        ...prev,
        [id]: {
          downloaded: total - pending.length,
          total,
          status: 'downloading',
        },
      }));

      const EMIT_EVERY = 4;
      let doneCount = total - pending.length;
      let emittedAt = doneCount;
      const emitProgress = (force = false) => {
        if (!force && doneCount - emittedAt < EMIT_EVERY) return;
        emittedAt = doneCount;
        const snap: DownloadProgress = {
          downloaded: doneCount,
          total,
          status: 'downloading',
        };
        setProgressMap((prev) => ({ ...prev, [id]: snap }));
      };

      let errorCount = 0;
      try {
        if (abort.signal.aborted) {
          setProgressMap((prev) => ({
            ...prev,
            [id]: {
              downloaded: doneCount,
              total,
              status: 'cancelled',
            },
          }));
          return;
        }
        await boundedMap(pending, concurrency, async (page) => {
          if (abort.signal.aborted) return;
          try {
            await downloadWithRetry(riwaya, page, abort.signal);
            doneCount++;
            emitProgress();
          } catch {
            if (abort.signal.aborted) return;
            errorCount++;
            emitProgress(true);
          }
        });
        const final: DownloadProgress = abort.signal.aborted
          ? {
              downloaded: doneCount,
              total,
              status: 'cancelled',
            }
          : errorCount > 0
            ? { downloaded: doneCount, total, status: 'error' }
            : { downloaded: total, total, status: 'done' };
        emitProgress(true);
        setProgressMap((prev) => ({ ...prev, [id]: final }));
      } finally {
        abortRef.current = null;
      }
    },
    [concurrency, setProgressMap],
  );

  const readRiwayaPageFromCache = useCallback(
    async (riwaya: Riwaya, page: number) => {
      try {
        return await readMushafPageFromDisk(riwaya, page);
      } catch {
        return null;
      }
    },
    [],
  );

  return {
    startRiwaya,
    cancel,
    isBusy,
    progress: progressMap,
    readRiwayaPageFromCache,
  };
}

/** Lightweight read-only accessor. */
export function useDownloadProgress(): ProgressMap {
  return useAtomValue(downloadProgressAtom);
}

export { downloadTafseer };
