/**
 * Shared constants for the offline-download module: page counts,
 * pre-download size estimates, and a byte formatter.
 */

import { type Riwaya, RIWAYA_PAGE_COUNTS } from '@/constants/riwayas';
import type { TafseerKey } from '@/constants/TafseerCdn';

export { RIWAYA_PAGE_COUNTS };

/** Rough per-page SVG size before a riwaya is downloaded. */
export const SVG_PAGE_BYTES_ESTIMATE = 12_000;

/** Rough pre-download size estimate per riwaya. */
export const RIWAYA_SIZE_ESTIMATE_BYTES: Record<Riwaya, number> =
  Object.fromEntries(
    Object.entries(RIWAYA_PAGE_COUNTS).map(([k, pages]) => [
      k,
      pages * SVG_PAGE_BYTES_ESTIMATE,
    ]),
  ) as Record<Riwaya, number>;

/** Pre-download size estimates per tafseer. */
export const TAFSEER_SIZE_ESTIMATE_BYTES: Record<TafseerKey, number> = {
  'quran-words': 13_700_000,
  baghawy: 8_100_000,
  earab: 5_400_000,
  katheer: 15_900_000,
  maany: 800_000,
  muyassar: 2_900_000,
  'nozool-wahidy': 2_100_000,
  qortoby: 20_300_000,
  saady: 6_600_000,
  tabary: 35_900_000,
  tanweer: 28_800_000,
  waseet: 19_800_000,
};

/** Format a byte count as a human-readable Arabic string. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} بايت`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} ك.ب`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} م.ب`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} ج.ب`;
}
