/**
 * Shared constants for the offline-download module: pre-download size
 * estimates and a byte formatter.
 */

import type { TafseerKey } from '@/constants/TafseerCdn';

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
