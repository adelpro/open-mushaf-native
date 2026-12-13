/**
 * CDN configuration + single source of truth for every tafseer the app
 * supports.
 *
 * Pre-compressed `.json.gz` files live in `cdn/tafaseer/` (under jsDelivr's
 * 20 MB per-file cap) and are decompressed on-device via `fflate` on both
 * Native and Web. Falls back to `v4.0.0` raw JSON on GitHub Raw if needed.
 * Override at runtime by setting `EXPO_PUBLIC_TAFSEER_CDN` in `.env`.
 */

import { decompressGzipToUtf8Async } from '@/utils/compression';

const DEFAULT_GZ_CDN_BASE =
  'https://cdn.jsdelivr.net/gh/adelpro/open-mushaf-native@open-mushaf-mubin-next/cdn/tafaseer';

export const TAFSEER_FALLBACK_CDN_BASE =
  'https://raw.githubusercontent.com/adelpro/open-mushaf-native/v4.0.0/assets/tafaseer';

const CUSTOM_CDN_BASE =
  typeof process !== 'undefined' ? process.env?.EXPO_PUBLIC_TAFSEER_CDN : '';

export const TAFSEER_CDN_BASE: string = CUSTOM_CDN_BASE || DEFAULT_GZ_CDN_BASE;

/** Canonical tafseer list in display order. */
export const TAFSEERS = [
  { id: 'baghawy', arabic: 'البغوي' },
  { id: 'earab', arabic: 'إعراب القرآن' },
  { id: 'katheer', arabic: 'تفسير ابن كثير' },
  { id: 'maany', arabic: 'معاني القرآن' },
  { id: 'muyassar', arabic: 'الميسر' },
  { id: 'nozool-wahidy', arabic: 'أسباب النزول' },
  { id: 'qortoby', arabic: 'القرطبي' },
  { id: 'saady', arabic: 'السعدي' },
  { id: 'tabary', arabic: 'الطبري' },
  { id: 'tanweer', arabic: 'تفسير التنوير' },
] as const;

export type TafseerKey = (typeof TAFSEERS)[number]['id'];
export type TafseerArabic = (typeof TAFSEERS)[number]['arabic'];

/** Human-readable Arabic labels. */
export const TAFSEER_ARABIC_LABEL: Record<TafseerKey, string> =
  Object.fromEntries(TAFSEERS.map((t) => [t.id, t.arabic])) as Record<
    TafseerKey,
    string
  >;

/** Canonical display order (matches `TAFSEERS` insertion order). */
export const TAFSEERS_LIST: readonly TafseerKey[] = TAFSEERS.map(
  (t) => t.id,
) as readonly TafseerKey[];

/** Build the primary URL for a tafseer file (`.json.gz` on jsDelivr by default). */
export function quranTafseerUrl(key: TafseerKey): string {
  if (CUSTOM_CDN_BASE) {
    const trimmed = CUSTOM_CDN_BASE.replace(/\/+$/, '');
    const ext =
      trimmed.endsWith('/tafaseer') &&
      !trimmed.includes('cdn.jsdelivr.net/gh/adelpro/open-mushaf-native@v4')
        ? '.json.gz'
        : '.json';
    return `${trimmed}/${key}${ext}`;
  }
  return `${TAFSEER_CDN_BASE}/${key}.json.gz`;
}

/** Build ordered candidate URLs (primary compressed `.json.gz` + raw `.json` fallback). */
export function quranTafseerUrls(key: TafseerKey): string[] {
  const primary = quranTafseerUrl(key);
  const fallback = `${TAFSEER_FALLBACK_CDN_BASE}/${key}.json`;
  return [...new Set([primary, fallback])];
}

export interface FetchedTafseerPayload {
  /** Raw bytes received from CDN (gzipped `.json.gz` or uncompressed fallback). */
  bytes: Uint8Array;
  /** Decoded UTF-8 JSON text ready for `JSON.parse`. */
  text: string;
}

/**
 * Fetch a tafseer payload as binary bytes and decompress via `fflate` if gzipped.
 * Transparently handles `.json.gz`, browser-inflated Web responses, and raw `.json`
 * fallbacks.
 */
export async function fetchTafseerPayload(
  key: TafseerKey,
  signal?: AbortSignal,
): Promise<FetchedTafseerPayload> {
  const urls = quranTafseerUrls(key);
  let lastError: Error | null = null;

  for (const url of urls) {
    if (signal?.aborted) {
      throw new Error('تم إلغاء التحميل');
    }
    try {
      const res = await fetch(url, signal ? { signal } : undefined);
      if (res.ok) {
        const buffer = await res.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const text = await decompressGzipToUtf8Async(bytes);
        return { bytes, text };
      }
      lastError = new Error(
        `HTTP ${res.status}${res.statusText ? `: ${res.statusText}` : ''} (${url})`,
      );
    } catch (err) {
      if (signal?.aborted) {
        throw err instanceof Error ? err : new Error('تم إلغاء التحميل');
      }
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError ?? new Error(`تعذّر تحميل التفسير (${key})`);
}

/** Convenience wrapper returning only the decoded UTF-8 JSON string. */
export async function fetchTafseerText(
  key: TafseerKey,
  signal?: AbortSignal,
): Promise<string> {
  const { text } = await fetchTafseerPayload(key, signal);
  return text;
}

/** Default tafseer to show when nothing is selected. */
export const DEFAULT_TAFSEER: TafseerKey = 'muyassar';
