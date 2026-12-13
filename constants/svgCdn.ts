/**
 * jsDelivr-backed GitHub mirror for quranpedia/quran-svg.
 *
 * Pinned to an immutable commit SHA so page SVG and JSON polygon coordinates
 * stay aligned unless deliberately bumped.
 *
 * Override at runtime by setting `EXPO_PUBLIC_QURAN_SVG_CDN` in `.env`.
 */

import { type Riwaya, RIWAYA_TO_UPSTREAM_PATH } from '@/constants/riwayas';

const PINNED_SHA = '1525aa7d6e94a4c17a051302767331ef500308ec';

const DEFAULT_CDN_BASE = `https://cdn.jsdelivr.net/gh/quranpedia/quran-svg@${PINNED_SHA}`;

export const QURAN_SVG_PINNED_SHA = PINNED_SHA;
export const QURAN_SVG_CDN_BASE: string =
  (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_QURAN_SVG_CDN) ||
  DEFAULT_CDN_BASE;

/** Build a URL for a single page SVG on the CDN. */
export function quranSvgPageUrl(qiraa: Riwaya, page: number): string {
  const path = RIWAYA_TO_UPSTREAM_PATH[qiraa];
  const padded = String(page).padStart(3, '0');
  return `${QURAN_SVG_CDN_BASE}/mushafs/${path}/svg/${padded}.svg`;
}

/** Build a URL for a single page JSON (polygon hit-regions) on the CDN. */
export function quranSvgJsonUrl(riwaya: Riwaya, page: number): string {
  const path = RIWAYA_TO_UPSTREAM_PATH[riwaya];
  const padded = String(page).padStart(3, '0');
  return `${QURAN_SVG_CDN_BASE}/mushafs/${path}/json/${padded}.json`;
}
