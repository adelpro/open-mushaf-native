import type { TafseerKey } from '@/constants/TafseerCdn';
import type { Riwaya } from '@/types';

import {
  assertResourceGeneration,
  getResourceGeneration,
  observeCachedPage,
  recordCachedPage,
  recordCachedTafseer,
  recordMissingTafseer,
} from './cacheState';
import { throwIfAborted } from './coordinator';
import * as storage from './downloads';
import { fetchTafseerText } from './fetchTafseer';
import { parseTafseer, utf8ByteLength } from './validation';
const pending = new Map<string, Promise<unknown>>();
async function serial<T>(
  key: string,
  signal: AbortSignal | undefined,
  action: () => Promise<T>,
): Promise<T> {
  const previous = pending.get(key);
  const operation = (async () => {
    await previous?.catch(() => {});
    throwIfAborted(signal);
    return action();
  })();
  pending.set(key, operation);
  try {
    return await operation;
  } finally {
    if (pending.get(key) === operation) pending.delete(key);
  }
}
export function ensureMushafPageCached(
  riwaya: Riwaya,
  page: number,
  signal?: AbortSignal,
): Promise<{ bytes: number }> {
  return serial('page:' + riwaya + ':' + page, signal, async () => {
    const generation = getResourceGeneration('mushaf:' + riwaya);
    if (
      await observeCachedPage(
        riwaya,
        page,
        () => storage.isMushafPageCached(riwaya, page),
        signal,
      )
    ) {
      throwIfAborted(signal);
      const bytes = await storage.readMushafPageFromDisk(riwaya, page);
      assertResourceGeneration('mushaf:' + riwaya, generation);
      recordCachedPage(riwaya, page);
      return { bytes: bytes.byteLength };
    }
    assertResourceGeneration('mushaf:' + riwaya, generation);
    return storage.downloadMushafPage(riwaya, page, signal);
  });
}
export async function ensureMushafPage(
  riwaya: Riwaya,
  page: number,
  signal?: AbortSignal,
): Promise<string> {
  await ensureMushafPageCached(riwaya, page, signal);
  throwIfAborted(signal);
  const uri = await storage.getMushafPageUri(riwaya, page);
  if (!uri) {
    const error = new Error('تعذر حفظ الصفحة. أعد المحاولة.');
    error.name = 'CachePersistenceError';
    throw error;
  }
  if (signal?.aborted) {
    storage.releaseMushafPageUri(uri);
    throwIfAborted(signal);
  }
  return uri;
}
export function ensureTafseer(
  key: TafseerKey,
  signal?: AbortSignal,
  requirePersistence = false,
): Promise<string> {
  return serial('tafseer:' + key, signal, async () => {
    const generation = getResourceGeneration('tafseer:' + key);
    let raw = await storage.readTafseerFromDisk(key);
    throwIfAborted(signal);
    assertResourceGeneration('tafseer:' + key, generation);
    if (raw === null) {
      recordMissingTafseer(key);
      raw = await fetchTafseerText(key, signal);
      assertResourceGeneration('tafseer:' + key, generation);
      try {
        const bytes = await storage.persistTafseer(key, raw, signal);
        if (bytes !== utf8ByteLength(raw))
          throw new Error('Tafseer persistence failed');
      } catch (error) {
        throwIfAborted(signal);
        assertResourceGeneration('tafseer:' + key, generation);
        if (requirePersistence) throw error;
        // Online content remains readable, but no offline-ready entry is published.
        return raw;
      }
    }
    throwIfAborted(signal);
    if (raw === null) throw new Error('تعذر حفظ التفسير. أعد المحاولة.');
    parseTafseer(raw, key);
    assertResourceGeneration('tafseer:' + key, generation);
    recordCachedTafseer(key);
    return raw;
  });
}
export async function ensureTafseerCached(
  key: TafseerKey,
  signal?: AbortSignal,
): Promise<{ bytes: number }> {
  return { bytes: utf8ByteLength(await ensureTafseer(key, signal, true)) };
}
