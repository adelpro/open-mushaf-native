import { atom } from 'jotai';

import { RIWAYAT_LIST } from '@/constants/riwayas';
import { riwayaTotalPages } from '@/utils/downloads';
import {
  getCacheIndex,
  subscribeCacheIndex,
} from '@/utils/downloads/cacheState';
const cacheIndexAtom = atom(getCacheIndex());
cacheIndexAtom.onMount = (set) => {
  set(getCacheIndex());
  return subscribeCacheIndex(() => {
    set(getCacheIndex());
  });
};
export const downloadedRiwayat = atom((get) => {
  const index = get(cacheIndexAtom);
  return RIWAYAT_LIST.filter(
    (key) => (index.pages[key]?.length ?? 0) === riwayaTotalPages(key),
  );
});
export const downloadedTafseers = atom((get) => [
  ...get(cacheIndexAtom).tafseers,
]);
