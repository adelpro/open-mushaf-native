import type { Riwaya } from '@/types';
import { isMushafPageCached, riwayaTotalPages } from '@/utils/downloads';

import { observeCachedPage } from './cacheState';
import { throwIfAborted } from './coordinator';
export async function collectPendingPages(
  riwaya: Riwaya,
  signal: AbortSignal,
  onMissing: () => void,
): Promise<number[]> {
  const pending: number[] = [];
  for (let page = 1; page <= riwayaTotalPages(riwaya); page++) {
    throwIfAborted(signal);
    const cached = await observeCachedPage(
      riwaya,
      page,
      () => isMushafPageCached(riwaya, page),
      signal,
    );
    throwIfAborted(signal);
    if (!cached) {
      onMissing();
      pending.push(page);
    }
  }
  return pending;
}
