/**
 * Native implementation of the offline-download module backed by `expo-file-system`.
 */

import { Directory, File, Paths } from 'expo-file-system';

import { RIWAYAT_LIST } from '@/constants/riwayas';
import { quranSvgPageUrl } from '@/constants/svgCdn';
import {
  fetchTafseerPayload,
  TafseerKey,
  TAFSEERS_LIST,
} from '@/constants/TafseerCdn';
import { Riwaya } from '@/types';
import {
  compressUtf8ToGzipAsync,
  decompressGzipToUtf8Async,
  ensureGzipBytesAsync,
} from '@/utils/compression';

import { RIWAYA_PAGE_COUNTS, RIWAYA_SIZE_ESTIMATE_BYTES } from './shared';

/* ---------------- Mushaf (riwaya) page cache ---------------- */

function mushafDir(riwaya: Riwaya): Directory {
  return new Directory(Paths.document, 'mushaf', riwaya);
}

function ensureMushafDir(riwaya: Riwaya): Directory {
  const dir = mushafDir(riwaya);
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

function pageFilename(page: number): string {
  return `${String(page).padStart(3, '0')}.svg`;
}

export async function isMushafPageCached(
  riwaya: Riwaya,
  page: number,
): Promise<boolean> {
  try {
    const dir = ensureMushafDir(riwaya);
    const file = new File(dir, pageFilename(page));
    return file.info().exists;
  } catch {
    return false;
  }
}

export async function readMushafPageFromDisk(
  riwaya: Riwaya,
  page: number,
): Promise<string> {
  const dir = ensureMushafDir(riwaya);
  const file = new File(dir, pageFilename(page));
  return file.text();
}

export async function persistMushafPage(
  riwaya: Riwaya,
  page: number,
  xml: string,
): Promise<number> {
  try {
    const dir = ensureMushafDir(riwaya);
    const file = new File(dir, pageFilename(page));
    if (!file.info().exists) file.create();
    file.write(xml);
    return xml.length;
  } catch {
    return 0;
  }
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
  const text = await res.text();
  const bytes = await persistMushafPage(riwaya, page, text);
  return { bytes };
}

export async function getMushafRiwayaDownloadedPages(
  riwaya: Riwaya,
): Promise<number> {
  try {
    const dir = mushafDir(riwaya);
    if (!dir.exists) return 0;
    let count = 0;
    for (const entry of dir.list()) {
      const isFile = !(entry instanceof Directory);
      if (isFile) count++;
    }
    return count;
  } catch {
    return 0;
  }
}

export async function getMushafRiwayaDirSizeBytes(
  riwaya: Riwaya,
): Promise<number> {
  try {
    const dir = mushafDir(riwaya);
    if (!dir.exists) return 0;
    let sum = 0;
    for (const entry of dir.list()) {
      const isFile = !(entry instanceof Directory);
      if (isFile && entry.info().exists) {
        sum += entry.info().size ?? 0;
      }
    }
    return sum;
  } catch {
    return 0;
  }
}

export async function deleteMushafRiwaya(riwaya: Riwaya): Promise<void> {
  try {
    const dir = mushafDir(riwaya);
    if (dir.exists) dir.delete();
  } catch {
    // Ignore missing or busy directory.
  }
}

export function riwayaTotalPages(riwaya: Riwaya): number {
  return RIWAYA_PAGE_COUNTS[riwaya];
}

export function riwayaEstimatedBytes(riwaya: Riwaya): number {
  return RIWAYA_SIZE_ESTIMATE_BYTES[riwaya];
}

/* ---------------- Tafseer cache ---------------- */

function tafseerDir(): Directory {
  return new Directory(Paths.document, 'tafseer');
}

function ensureTafseerDir(): Directory {
  const dir = tafseerDir();
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

function tafseerFilename(key: TafseerKey): string {
  return `${key}.json`;
}

function tafseerGzFilename(key: TafseerKey): string {
  return `${key}.json.gz`;
}

export async function isTafseerCached(key: TafseerKey): Promise<boolean> {
  try {
    const dir = ensureTafseerDir();
    return (
      new File(dir, tafseerGzFilename(key)).info().exists ||
      new File(dir, tafseerFilename(key)).info().exists
    );
  } catch {
    return false;
  }
}

export async function readTafseerFromDisk(
  key: TafseerKey,
): Promise<string | null> {
  try {
    const dir = ensureTafseerDir();
    const gzFile = new File(dir, tafseerGzFilename(key));
    if (gzFile.info().exists) {
      const bytes = await gzFile.bytes();
      return await decompressGzipToUtf8Async(bytes);
    }
    const legacyFile = new File(dir, tafseerFilename(key));
    if (!legacyFile.info().exists) return null;
    return await legacyFile.text();
  } catch {
    return null;
  }
}

export async function persistTafseerBytes(
  key: TafseerKey,
  rawBytes: Uint8Array,
): Promise<number> {
  try {
    const dir = ensureTafseerDir();
    const gzFile = new File(dir, tafseerGzFilename(key));
    if (!gzFile.info().exists) gzFile.create();
    const compressed = await ensureGzipBytesAsync(rawBytes);
    await gzFile.write(compressed);

    const legacyFile = new File(dir, tafseerFilename(key));
    if (legacyFile.info().exists) legacyFile.delete();

    return compressed.byteLength;
  } catch {
    return 0;
  }
}

export async function persistTafseer(
  key: TafseerKey,
  json: string,
): Promise<number> {
  try {
    const dir = ensureTafseerDir();
    const gzFile = new File(dir, tafseerGzFilename(key));
    if (!gzFile.info().exists) gzFile.create();
    const compressed = await compressUtf8ToGzipAsync(json);
    await gzFile.write(compressed);

    const legacyFile = new File(dir, tafseerFilename(key));
    if (legacyFile.info().exists) legacyFile.delete();

    return compressed.byteLength;
  } catch {
    return 0;
  }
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
  try {
    const dir = ensureTafseerDir();
    const gzFile = new File(dir, tafseerGzFilename(key));
    if (gzFile.info().exists) {
      return gzFile.info().size ?? 0;
    }
    const legacyFile = new File(dir, tafseerFilename(key));
    if (!legacyFile.info().exists) return 0;
    return legacyFile.info().size ?? 0;
  } catch {
    return 0;
  }
}

export async function deleteTafseer(key: TafseerKey): Promise<void> {
  try {
    const dir = ensureTafseerDir();
    const gzFile = new File(dir, tafseerGzFilename(key));
    if (gzFile.info().exists) gzFile.delete();
    const legacyFile = new File(dir, tafseerFilename(key));
    if (legacyFile.info().exists) legacyFile.delete();
  } catch {
    // Ignore.
  }
}

/* ---------------- Aggregated storage snapshot ---------------- */

export async function getStorageSnapshot(): Promise<{
  totalBytes: number;
  byRiwaya: Partial<Record<Riwaya, number>>;
  byTafseer: Partial<Record<TafseerKey, number>>;
}> {
  const byRiwaya: Partial<Record<Riwaya, number>> = {};
  let total = 0;
  for (const riwaya of RIWAYAT_LIST) {
    const bytes = await getMushafRiwayaDirSizeBytes(riwaya);
    byRiwaya[riwaya] = bytes;
    total += bytes;
  }
  const byTafseer: Partial<Record<TafseerKey, number>> = {};
  for (const key of TAFSEERS_LIST) {
    const bytes = await getTafseerFileSizeBytes(key);
    byTafseer[key] = bytes;
    total += bytes;
  }
  return { totalBytes: total, byRiwaya, byTafseer };
}
