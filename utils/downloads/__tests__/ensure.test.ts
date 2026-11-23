import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  getCacheIndex,
  recordDeletedRiwaya,
  recordDeletedTafseer,
} from '../cacheState';
import * as storage from '../downloads';
import {
  ensureMushafPage,
  ensureMushafPageCached,
  ensureTafseer,
  ensureTafseerCached,
} from '../ensure';
import { fetchTafseerText } from '../fetchTafseer';
vi.mock('../fetchTafseer', () => ({ fetchTafseerText: vi.fn() }));
vi.mock('../downloads', () => ({
  isMushafPageCached: vi.fn(),
  readMushafPageFromDisk: vi.fn(),
  downloadMushafPage: vi.fn(),
  getMushafPageUri: vi.fn(),
  releaseMushafPageUri: vi.fn(),
  readTafseerFromDisk: vi.fn(),
  downloadTafseer: vi.fn(),
  persistTafseer: vi.fn(),
}));
vi.mock('../validation', () => ({
  parseTafseer: (raw: string) => JSON.parse(raw),
  utf8ByteLength: (raw: string) => raw.length,
}));
beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(fetchTafseerText).mockResolvedValue('[]');
  vi.mocked(storage.persistTafseer).mockResolvedValue(2);
  vi.mocked(storage.isMushafPageCached).mockResolvedValue(false);
  vi.mocked(storage.downloadMushafPage).mockResolvedValue({ bytes: 99 });
  vi.mocked(storage.getMushafPageUri).mockResolvedValue('file:///1.png');
});
describe('one cache for reading and bulk downloads', () => {
  it('keeps online tafseer readable when persistence fails without claiming offline availability', async () => {
    recordDeletedTafseer('muyassar');
    vi.mocked(storage.readTafseerFromDisk).mockResolvedValue(null);
    vi.mocked(storage.persistTafseer).mockRejectedValue(
      new Error('quota exceeded'),
    );
    await expect(ensureTafseer('muyassar')).resolves.toBe('[]');
    expect(getCacheIndex().tafseers).not.toContain('muyassar');
  });
  it('rejects the same persistence failure for an explicit bulk tafseer download', async () => {
    recordDeletedTafseer('muyassar');
    vi.mocked(storage.readTafseerFromDisk).mockResolvedValue(null);
    vi.mocked(storage.persistTafseer).mockRejectedValue(
      new Error('quota exceeded'),
    );
    await expect(ensureTafseerCached('muyassar')).rejects.toThrow(
      'quota exceeded',
    );
    expect(getCacheIndex().tafseers).not.toContain('muyassar');
  });
  it('does not republish a page observed before deletion completed', async () => {
    let finish!: (value: Uint8Array) => void;
    vi.mocked(storage.isMushafPageCached).mockResolvedValue(true);
    vi.mocked(storage.readMushafPageFromDisk).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const operation = ensureMushafPageCached('hafs', 1);
    await vi.waitFor(() =>
      expect(storage.readMushafPageFromDisk).toHaveBeenCalled(),
    );
    recordDeletedRiwaya('hafs');
    finish(new Uint8Array([1]));
    await expect(operation).rejects.toMatchObject({
      name: 'CacheInvalidatedError',
    });
    expect(getCacheIndex().pages.hafs).toEqual([]);
  });
  it('does not republish a tafseer read that finishes after deletion', async () => {
    let finish!: (value: string) => void;
    vi.mocked(storage.readTafseerFromDisk).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const operation = ensureTafseer('muyassar');
    await vi.waitFor(() =>
      expect(storage.readTafseerFromDisk).toHaveBeenCalled(),
    );
    recordDeletedTafseer('muyassar');
    finish('[]');
    await expect(operation).rejects.toMatchObject({
      name: 'CacheInvalidatedError',
    });
    expect(getCacheIndex().tafseers).not.toContain('muyassar');
  });
  it('returns an existing page without a network request', async () => {
    vi.mocked(storage.isMushafPageCached).mockResolvedValue(true);
    vi.mocked(storage.readMushafPageFromDisk).mockResolvedValue(
      new Uint8Array([1]),
    );
    expect(await ensureMushafPage('hafs', 1)).toBe('file:///1.png');
    expect(storage.downloadMushafPage).not.toHaveBeenCalled();
  });
  it('fetches and persists a miss before returning its local URI', async () => {
    expect(await ensureMushafPage('hafs', 1)).toBe('file:///1.png');
    expect(storage.downloadMushafPage).toHaveBeenCalledWith(
      'hafs',
      1,
      undefined,
    );
  });
  it('rejects offline and persistence failures without returning a CDN URI', async () => {
    vi.mocked(storage.downloadMushafPage).mockRejectedValue(
      new Error('offline'),
    );
    await expect(ensureMushafPage('hafs', 1)).rejects.toThrow('offline');
    expect(storage.getMushafPageUri).not.toHaveBeenCalled();
  });
  it('serializes a concurrent reading and bulk request and rechecks the cache', async () => {
    let cached = false;
    vi.mocked(storage.isMushafPageCached).mockImplementation(
      async () => cached,
    );
    vi.mocked(storage.downloadMushafPage).mockImplementation(async () => {
      cached = true;
      return { bytes: 1 };
    });
    vi.mocked(storage.readMushafPageFromDisk).mockResolvedValue(
      new Uint8Array([1]),
    );
    await Promise.all([
      ensureMushafPage('hafs', 1),
      ensureMushafPageCached('hafs', 1),
    ]);
    expect(storage.downloadMushafPage).toHaveBeenCalledTimes(1);
  });
  it('honors cancellation before work starts', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      ensureMushafPage('hafs', 1, controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(storage.downloadMushafPage).not.toHaveBeenCalled();
  });
  it('loads tafseer from disk and persists misses through the download helper', async () => {
    vi.mocked(storage.readTafseerFromDisk)
      .mockResolvedValueOnce(null)
      .mockResolvedValue('[]');
    await expect(ensureTafseer('muyassar')).resolves.toBe('[]');
    expect(storage.persistTafseer).toHaveBeenCalledTimes(1);
    vi.mocked(storage.downloadTafseer).mockClear();
    await ensureTafseer('muyassar');
    expect(storage.downloadTafseer).not.toHaveBeenCalled();
  });
});
