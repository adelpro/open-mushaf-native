import { beforeEach, describe, expect, it, vi } from 'vitest';

import { normalizeTafseerKey } from '@/constants/TafseerCdn';

import { rebuildCacheIndex } from '../cacheIndex';
import {
  getCacheIndex,
  observeCachedPage,
  publishCacheIndex,
  recordCachedPage,
  recordCachedTafseer,
  recordDeletedRiwaya,
  recordDeletedTafseer,
} from '../cacheState';
import * as storage from '../downloads';
vi.mock('../downloads', () => ({
  isMushafPageCached: vi.fn(),
  isTafseerCached: vi.fn(),
  riwayaTotalPages: () => 3,
}));
beforeEach(() => {
  vi.resetAllMocks();
  publishCacheIndex({ pages: {}, tafseers: [], ready: false });
  vi.mocked(storage.isMushafPageCached).mockResolvedValue(false);
  vi.mocked(storage.isTafseerCached).mockResolvedValue(false);
});
describe('disk authoritative index', () => {
  it('ignores a final cache read that finishes after cancellation', async () => {
    const controller = new AbortController();
    const read = vi.fn(async () => {
      controller.abort();
      return false;
    });
    await expect(
      observeCachedPage('hafs', 1, read, controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(getCacheIndex().pages.hafs).toBeUndefined();
  });
  it('rechecks a missing observation if a writer cached the page during the await', async () => {
    const read = vi
      .fn()
      .mockImplementationOnce(async () => {
        recordCachedPage('hafs', 1);
        return false;
      })
      .mockResolvedValue(true);
    expect(await observeCachedPage('hafs', 1, read)).toBe(true);
    expect(read).toHaveBeenCalledTimes(2);
    expect(getCacheIndex().pages.hafs).toEqual([1]);
  });
  it('replaces stale completion hints with validated disk contents at startup', async () => {
    publishCacheIndex({
      pages: { hafs: [1, 2, 3] },
      tafseers: ['muyassar'],
      ready: true,
    });
    vi.mocked(storage.isMushafPageCached).mockImplementation(
      async (riwaya, page) => riwaya === 'hafs' && page === 1,
    );
    await rebuildCacheIndex();
    expect(getCacheIndex().pages.hafs).toEqual([1]);
    expect(getCacheIndex().tafseers).toEqual([]);
  });
  it('updates partial page counts and clears deleted resources', () => {
    recordCachedPage('hafs', 1);
    recordCachedPage('hafs', 1);
    recordCachedPage('hafs', 2);
    expect(getCacheIndex().pages.hafs).toEqual([1, 2]);
    recordDeletedRiwaya('hafs');
    expect(getCacheIndex().pages.hafs).toEqual([]);
    recordCachedTafseer('muyassar');
    recordDeletedTafseer('muyassar');
    expect(getCacheIndex().tafseers).toEqual([]);
  });
  it('does not let a startup scan overwrite a concurrent successful persist', async () => {
    let changed = false;
    vi.mocked(storage.isMushafPageCached).mockImplementation(
      async (riwaya, page) => {
        if (!changed) {
          changed = true;
          recordCachedPage('hafs', 1);
        }
        return riwaya === 'hafs' && page === 1;
      },
    );
    await rebuildCacheIndex();
    expect(getCacheIndex().pages.hafs).toEqual([1]);
    expect(getCacheIndex().ready).toBe(true);
  });
  it.each([
    ['wahidy', 'nozool-wahidy'],
    ['waseet', 'muyassar'],
    ['not-real', 'muyassar'],
    ['tabary', 'tabary'],
  ])('migrates %s to %s', (legacy, current) => {
    expect(normalizeTafseerKey(legacy)).toBe(current);
  });
});
