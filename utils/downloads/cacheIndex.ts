import { RIWAYAT_LIST } from '@/constants/riwayas';
import { TafseerKey, TAFSEERS_LIST } from '@/constants/TafseerCdn';

import { getCacheRevision, publishCacheIndex } from './cacheState';
import {
  isMushafPageCached,
  isTafseerCached,
  riwayaTotalPages,
} from './downloads';
let rebuilding: Promise<void> | undefined;
export function rebuildCacheIndex(): Promise<void> {
  if (rebuilding) return rebuilding;
  rebuilding = scanUntilStable().finally(() => {
    rebuilding = undefined;
  });
  return rebuilding;
}
async function scanUntilStable() {
  let revision: number;
  do {
    revision = getCacheRevision();
    const entries = await Promise.all(
      RIWAYAT_LIST.map(async (riwaya) => {
        const pages: number[] = [];
        for (let page = 1; page <= riwayaTotalPages(riwaya); page++)
          if (await isMushafPageCached(riwaya, page)) pages.push(page);
        return [riwaya, pages] as const;
      }),
    );
    const tafseers: TafseerKey[] = [];
    for (const key of TAFSEERS_LIST)
      if (await isTafseerCached(key)) tafseers.push(key);
    if (revision === getCacheRevision()) {
      publishCacheIndex({
        pages: Object.fromEntries(entries),
        tafseers,
        ready: true,
      });
      return;
    }
  } while (true);
}
