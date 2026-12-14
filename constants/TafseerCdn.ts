/**
 * CDN configuration + single source of truth for every tafseer the app
 * supports (both word-level and ayah-level).
 *
 * Pre-compressed `.json.gz` files live in `cdn/tafaseer/` (under jsDelivr's
 * 20 MB per-file cap) and are decompressed on-device via `fflate` on both
 * Native and Web. Falls back to raw JSON on GitHub Raw if needed.
 * Override at runtime by setting `EXPO_PUBLIC_TAFSEER_CDN` in `.env`.
 */

import { decompressGzipToUtf8Async } from '@/utils/compression';

const DEFAULT_GZ_CDN_BASE =
  'https://cdn.jsdelivr.net/gh/adelpro/open-mushaf-native@open-mushaf-mubin-next/cdn/tafaseer';

export const TAFSEER_FALLBACK_CDN_BASE =
  'https://raw.githubusercontent.com/adelpro/open-mushaf-native/v4.0.0/assets/tafaseer';

export const QURAN_WORDS_FALLBACK_URL =
  'https://raw.githubusercontent.com/adelpro/mubin/develop/data/tafseers/quran-words.json';

const CUSTOM_CDN_BASE =
  typeof process !== 'undefined' ? process.env?.EXPO_PUBLIC_TAFSEER_CDN : '';

export const TAFSEER_CDN_BASE: string = CUSTOM_CDN_BASE || DEFAULT_GZ_CDN_BASE;

export type TafseerScope = 'word' | 'ayah' | 'both';

/** Canonical tafseer list in display order with word/ayah scope metadata. */
export const TAFSEERS = [
  {
    id: 'quran-words',
    arabic: 'كلمات القرآن',
    scope: 'both' as TafseerScope,
    source: 'موقع كلمات القرآن (quran-words.com)',
  },
  { id: 'earab', arabic: 'إعراب القرآن', scope: 'both' as TafseerScope },
  { id: 'maany', arabic: 'معاني القرآن', scope: 'both' as TafseerScope },
  { id: 'muyassar', arabic: 'الميسر', scope: 'ayah' as TafseerScope },
  { id: 'saady', arabic: 'السعدي', scope: 'ayah' as TafseerScope },
  { id: 'katheer', arabic: 'تفسير ابن كثير', scope: 'ayah' as TafseerScope },
  { id: 'baghawy', arabic: 'البغوي', scope: 'ayah' as TafseerScope },
  { id: 'qortoby', arabic: 'القرطبي', scope: 'ayah' as TafseerScope },
  { id: 'tabary', arabic: 'الطبري', scope: 'ayah' as TafseerScope },
  { id: 'tanweer', arabic: 'تفسير التنوير', scope: 'ayah' as TafseerScope },
  { id: 'waseet', arabic: 'التفسير الوسيط', scope: 'ayah' as TafseerScope },
  {
    id: 'nozool-wahidy',
    arabic: 'أسباب النزول',
    scope: 'ayah' as TafseerScope,
  },
] as const;

export type TafseerKey = (typeof TAFSEERS)[number]['id'];
export type TafseerArabic = (typeof TAFSEERS)[number]['arabic'];

/** Human-readable Arabic labels. */
export const TAFSEER_ARABIC_LABEL: Record<TafseerKey, string> =
  Object.fromEntries(TAFSEERS.map((t) => [t.id, t.arabic])) as Record<
    TafseerKey,
    string
  >;

/** Word/ayah scope lookup per tafseer book. */
export const TAFSEER_SCOPE: Record<TafseerKey, TafseerScope> =
  Object.fromEntries(TAFSEERS.map((t) => [t.id, t.scope])) as Record<
    TafseerKey,
    TafseerScope
  >;

/** Optional scholarly source attribution for external datasets. */
export const TAFSEER_SOURCE: Partial<Record<TafseerKey, string>> =
  Object.fromEntries(
    TAFSEERS.filter((t) => 'source' in t && t.source).map((t) => [
      t.id,
      (t as { id: TafseerKey; source: string }).source,
    ]),
  );

/** Canonical display order (matches `TAFSEERS` insertion order). */
export const TAFSEERS_LIST: readonly TafseerKey[] = TAFSEERS.map(
  (t) => t.id,
) as readonly TafseerKey[];

/** Books supporting word-level inspection. */
export const WORD_TAFSEERS_LIST: readonly TafseerKey[] = TAFSEERS.filter(
  (t) => t.scope === 'word' || t.scope === 'both',
).map((t) => t.id) as readonly TafseerKey[];

/** Books supporting ayah-level tafseer. */
export const AYAH_TAFSEERS_LIST: readonly TafseerKey[] = TAFSEERS.filter(
  (t) => t.scope === 'ayah' || t.scope === 'both',
).map((t) => t.id) as readonly TafseerKey[];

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
  const fallback =
    key === 'quran-words'
      ? QURAN_WORDS_FALLBACK_URL
      : `${TAFSEER_FALLBACK_CDN_BASE}/${key}.json`;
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

/** Default ayah tafseer to show when nothing is selected. */
export const DEFAULT_TAFSEER: TafseerKey = 'muyassar';

/** Default word-level tafseer to show when word mode is selected. */
export const DEFAULT_WORD_TAFSEER: TafseerKey = 'quran-words';
