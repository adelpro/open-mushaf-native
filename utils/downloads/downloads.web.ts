/**
 * Web implementation of the offline-download module backed by the
 * browser Cache API + `navigator.storage.estimate()`.
 */

import { RIWAYAT_LIST } from '@/constants/riwayas';
import { quranSvgPageUrl } from '@/constants/svgCdn';
import {
  fetchTafseerPayload,
  quranTafseerUrl,
  TafseerKey,
  TAFSEERS_LIST,
} from '@/constants/TafseerCdn';
import { Riwaya } from '@/types';
import {
  compressUtf8ToGzipAsync,
  decompressGzipToUtf8Async,
  ensureGzipBytesAsync,
} from '@/utils/compression';

import { RIWAYA_PAGE_COUNTS, SVG_PAGE_BYTES_ESTIMATE } from './shared';

const CACHE_NAMES = {
  mushafPack: (riwaya: Riwaya) => `mushaf-download-${riwaya}`,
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

async function matchInCache(
  cacheName: string,
  url: string,
): Promise<Response | undefined> {
  const cache = await openCache(cacheName);
  if (!cache) return undefined;
  return cache.match(url);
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

/* ────── mushaf (riwaya) page cache ────── */

export async function isMushafPageCached(
  riwaya: Riwaya,
  page: number,
): Promise<boolean> {
  const url = quranSvgPageUrl(riwaya, page);
  const cacheName = CACHE_NAMES.mushafPack(riwaya);
  const res = await matchInCache(cacheName, url);
  return res !== undefined;
}

export async function readMushafPageFromDisk(
  riwaya: Riwaya,
  page: number,
): Promise<string> {
  const url = quranSvgPageUrl(riwaya, page);
  const res = await matchInCache(CACHE_NAMES.mushafPack(riwaya), url);
  if (!res) throw new Error(`Cache miss for ${url}`);
  return res.text();
}

export async function persistMushafPage(
  riwaya: Riwaya,
  page: number,
  xml: string,
): Promise<number> {
  const url = quranSvgPageUrl(riwaya, page);
  const cache = await openCache(CACHE_NAMES.mushafPack(riwaya));
  if (!cache) return 0;
  return putInCache(cache, url, xml, xml.length, {
    'Content-Type': 'image/svg+xml',
  });
}

export async function downloadMushafPage(
  riwaya: Riwaya,
  page: number,
  signal?: AbortSignal,
): Promise<{ bytes: number }> {
  const url = quranSvgPageUrl(riwaya, page);
  const res = await fetch(url, signal ? { signal } : undefined);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  const cloned = res.clone();
  const text = await res.text();
  await persistMushafPage(riwaya, page, text);
  void cloned.text();
  return { bytes: text.length };
}

export async function getMushafRiwayaDownloadedPages(
  riwaya: Riwaya,
): Promise<number> {
  const cache = await openCache(CACHE_NAMES.mushafPack(riwaya));
  if (!cache) return 0;
  const requests = await cache.keys();
  return requests.length;
}

export async function getMushafRiwayaDirSizeBytes(
  riwaya: Riwaya,
): Promise<number> {
  const cache = await openCache(CACHE_NAMES.mushafPack(riwaya));
  if (!cache) return 0;
  const requests = await cache.keys();
  let total = 0;
  for (const req of requests) {
    const res = await cache.match(req);
    if (!res) continue;
    const blob = await res.clone().blob();
    total += blob.size;
  }
  return total;
}

export async function deleteMushafRiwaya(riwaya: Riwaya): Promise<void> {
  if (typeof caches === 'undefined') return;
  await caches.delete(CACHE_NAMES.mushafPack(riwaya));
}

export function riwayaTotalPages(riwaya: Riwaya): number {
  return RIWAYA_PAGE_COUNTS[riwaya];
}

export const riwayaEstimatedBytes = (riwaya: Riwaya): number =>
  RIWAYA_PAGE_COUNTS[riwaya] * SVG_PAGE_BYTES_ESTIMATE;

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
  byRiwaya: Partial<Record<Riwaya, number>>;
  byTafseer: Partial<Record<TafseerKey, number>>;
}> {
  const byRiwaya: Partial<Record<Riwaya, number>> = {};
  let total = 0;
  for (const r of RIWAYAT_LIST) {
    const bytes = await getMushafRiwayaDirSizeBytes(r);
    byRiwaya[r] = bytes;
    total += bytes;
  }
  const byTafseer: Partial<Record<TafseerKey, number>> = {};
  for (const k of TAFSEERS_LIST) {
    const bytes = await getTafseerFileSizeBytes(k);
    byTafseer[k] = bytes;
    total += bytes;
  }
  return { totalBytes: total, byRiwaya, byTafseer };
}
