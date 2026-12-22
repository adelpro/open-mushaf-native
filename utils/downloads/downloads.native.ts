/**
 * Native implementation of the offline-download module backed by `expo-file-system`.
 */

import { Directory, File, Paths } from 'expo-file-system';

import {
  fetchTafseerPayload,
  TafseerKey,
  TAFSEERS_LIST,
} from '@/constants/TafseerCdn';
import {
  compressUtf8ToGzipAsync,
  decompressGzipToUtf8Async,
  ensureGzipBytesAsync,
} from '@/utils/compression';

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
  byTafseer: Partial<Record<TafseerKey, number>>;
}> {
  let total = 0;
  const byTafseer: Partial<Record<TafseerKey, number>> = {};
  for (const key of TAFSEERS_LIST) {
    const bytes = await getTafseerFileSizeBytes(key);
    byTafseer[key] = bytes;
    total += bytes;
  }
  return { totalBytes: total, byTafseer };
}
