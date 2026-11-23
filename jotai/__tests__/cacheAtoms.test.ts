import { createStore } from 'jotai/vanilla';
import { beforeEach, expect, it } from 'vitest';

import { riwayaTotalPages } from '@/utils/downloads';
import {
  publishCacheIndex,
  recordCachedPage,
  recordCachedTafseer,
  recordDeletedTafseer,
} from '@/utils/downloads/cacheState';

import { downloadedRiwayat, downloadedTafseers } from '../cacheAtoms';
beforeEach(() => publishCacheIndex({ pages: {}, tafseers: [], ready: true }));
it('derives subscribed compatibility atoms exclusively from verified cache entries', () => {
  const store = createStore();
  const unsubscribeRiwaya = store.sub(downloadedRiwayat, () => {});
  const unsubscribeTafseer = store.sub(downloadedTafseers, () => {});
  expect(store.get(downloadedRiwayat)).toEqual([]);
  recordCachedPage('hafs', 1);
  expect(store.get(downloadedRiwayat)).toEqual([]);
  publishCacheIndex({
    pages: {
      hafs: Array.from({ length: riwayaTotalPages('hafs') }, (_, i) => i + 1),
    },
    tafseers: [],
    ready: true,
  });
  expect(store.get(downloadedRiwayat)).toEqual(['hafs']);
  recordCachedTafseer('muyassar');
  expect(store.get(downloadedTafseers)).toEqual(['muyassar']);
  recordDeletedTafseer('muyassar');
  expect(store.get(downloadedTafseers)).toEqual([]);
  unsubscribeRiwaya();
  unsubscribeTafseer();
});
