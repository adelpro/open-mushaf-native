/**
 * Web implementation of the offline-download module backed by the
 * browser Cache API + `navigator.storage.estimate()`.
 */

import {
  fetchTafseerPayload,
  quranTafseerUrl,
  TafseerKey,
  TAFSEERS_LIST,
} from '@/constants/TafseerCdn';
import {
  compressUtf8ToGzipAsync,
  decompressGzipToUtf8Async,
  ensureGzipBytesAsync,
} from '@/utils/compression';

const CACHE_NAMES = {
  tafseer: (key: TafseerKey) => `tafseer-download-${key}`,
};

async function openCache(name: string): Promise<Cache | null> {
  if (typeof caches === 'undefined') return null;
  try {
    return await caches.open(name);
  } catch {
    return null;
  }
}

async function putInCache(
  cache: Cache,
  url: string,
  body: BodyInit,
  byteLength: number,
  headers: Record<string, string>,
): Promise<number> {
  try {
    await cache.put(
      new Request(url),
      new Response(body, {
        headers,
      }),
    );
    return byteLength;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      throw new Error(
        'مساحة التخزين في المتصفح ممتلئة (QuotaExceededError). احذف بعض التنزيلات ثم أعد المحاولة.',
      );
    }
    throw err;
  }
}

/* ────── tafseer cache ────── */

export async function isTafseerCached(key: TafseerKey): Promise<boolean> {
  const cache = await openCache(CACHE_NAMES.tafseer(key));
  if (!cache) return false;
  const res = await cache.match(quranTafseerUrl(key));
  return res !== undefined;
}

export async function readTafseerFromDisk(
  key: TafseerKey,
): Promise<string | null> {
  const cache = await openCache(CACHE_NAMES.tafseer(key));
  if (!cache) return null;
  const res = await cache.match(quranTafseerUrl(key));
  if (!res) return null;
  const buffer = await res.arrayBuffer();
  return decompressGzipToUtf8Async(new Uint8Array(buffer));
}

export async function persistTafseerBytes(
  key: TafseerKey,
  rawBytes: Uint8Array,
): Promise<number> {
  const cache = await openCache(CACHE_NAMES.tafseer(key));
  if (!cache) return 0;
  const compressed = await ensureGzipBytesAsync(rawBytes);
  const payload = new Blob([new Uint8Array(compressed)], {
    type: 'application/gzip',
  });
  return putInCache(
    cache,
    quranTafseerUrl(key),
    payload,
    compressed.byteLength,
    {
      'Content-Type': 'application/gzip',
      'X-Content-Encoding': 'gzip',
    },
  );
}

export async function persistTafseer(
  key: TafseerKey,
  json: string,
): Promise<number> {
  const cache = await openCache(CACHE_NAMES.tafseer(key));
  if (!cache) return 0;
  const compressed = await compressUtf8ToGzipAsync(json);
  const payload = new Blob([new Uint8Array(compressed)], {
    type: 'application/gzip',
  });
  return putInCache(
    cache,
    quranTafseerUrl(key),
    payload,
    compressed.byteLength,
    {
      'Content-Type': 'application/gzip',
      'X-Content-Encoding': 'gzip',
    },
  );
}

export async function downloadTafseer(
  key: TafseerKey,
  signal?: AbortSignal,
): Promise<{ bytes: number }> {
  const { bytes: rawBytes } = await fetchTafseerPayload(key, signal);
  const bytes = await persistTafseerBytes(key, rawBytes);
  return { bytes };
}

export async function getTafseerFileSizeBytes(
  key: TafseerKey,
): Promise<number> {
  const cache = await openCache(CACHE_NAMES.tafseer(key));
  if (!cache) return 0;
  const res = await cache.match(quranTafseerUrl(key));
  if (!res) return 0;
  const buf = await res.clone().arrayBuffer();
  return buf.byteLength;
}

export async function deleteTafseer(key: TafseerKey): Promise<void> {
  if (typeof caches === 'undefined') return;
  await caches.delete(CACHE_NAMES.tafseer(key));
}

/* ────── aggregated storage snapshot ────── */

export async function getStorageSnapshot(): Promise<{
  totalBytes: number;
  byTafseer: Partial<Record<TafseerKey, number>>;
}> {
  let total = 0;
  const byTafseer: Partial<Record<TafseerKey, number>> = {};
  for (const k of TAFSEERS_LIST) {
    const bytes = await getTafseerFileSizeBytes(k);
    byTafseer[k] = bytes;
    total += bytes;
  }
  return { totalBytes: total, byTafseer };
}
