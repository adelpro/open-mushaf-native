import type { TafseerKey } from '@/constants/TafseerCdn';
import type { Riwaya } from '@/types';

import { throwIfAborted } from './coordinator';
export type CacheIndex = {
  pages: Partial<Record<Riwaya, readonly number[]>>;
  tafseers: readonly TafseerKey[];
  ready: boolean;
};
const empty: CacheIndex = { pages: {}, tafseers: [], ready: false };
let snapshot = empty;
let revision = 0;
const listeners = new Set<() => void>();
export const getCacheIndex = () => snapshot;
export const getServerCacheIndex = () => empty;
export const getCacheRevision = () => revision;
export function subscribeCacheIndex(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function publishCacheIndex(next: CacheIndex) {
  snapshot = next;
  revision++;
  listeners.forEach((listener) => listener());
}
export function recordCachedPage(riwaya: Riwaya, page: number) {
  const key = riwaya + ':' + page;
  pageVersions.set(key, getPageVersion(riwaya, page) + 1);
  const pages = snapshot.pages[riwaya] ?? [];
  if (pages.includes(page)) return;
  publishCacheIndex({
    ...snapshot,
    pages: { ...snapshot.pages, [riwaya]: [...pages, page] },
  });
}
export function recordCachedTafseer(key: TafseerKey) {
  if (!snapshot.tafseers.includes(key))
    publishCacheIndex({ ...snapshot, tafseers: [...snapshot.tafseers, key] });
}
export function recordDeletedRiwaya(riwaya: Riwaya) {
  invalidateResource('mushaf:' + riwaya);
  publishCacheIndex({
    ...snapshot,
    pages: { ...snapshot.pages, [riwaya]: [] },
  });
}
export function recordDeletedTafseer(key: TafseerKey) {
  invalidateResource('tafseer:' + key);
  publishCacheIndex({
    ...snapshot,
    tafseers: snapshot.tafseers.filter((item) => item !== key),
  });
}

export function recordMissingPage(riwaya: Riwaya, page: number) {
  const pages = snapshot.pages[riwaya] ?? [];
  if (pages.includes(page))
    publishCacheIndex({
      ...snapshot,
      pages: {
        ...snapshot.pages,
        [riwaya]: pages.filter((item) => item !== page),
      },
    });
}

const generations = new Map<string, number>();
export function getResourceGeneration(resource: string): number {
  return generations.get(resource) ?? 0;
}
export function assertResourceGeneration(resource: string, generation: number) {
  if (getResourceGeneration(resource) !== generation) {
    const error = new Error('Cache changed during operation. Retry.');
    error.name = 'CacheInvalidatedError';
    throw error;
  }
}
function invalidateResource(resource: string) {
  generations.set(resource, getResourceGeneration(resource) + 1);
}

export function recordMissingTafseer(key: TafseerKey) {
  if (snapshot.tafseers.includes(key))
    publishCacheIndex({
      ...snapshot,
      tafseers: snapshot.tafseers.filter((item) => item !== key),
    });
}

const pageVersions = new Map<string, number>();
export function getPageVersion(riwaya: Riwaya, page: number): number {
  return pageVersions.get(riwaya + ':' + page) ?? 0;
}
/** Observe and publish atomically with respect to successful cache writers. */
export async function observeCachedPage(
  riwaya: Riwaya,
  page: number,
  read: () => Promise<boolean>,
  signal?: AbortSignal,
): Promise<boolean> {
  for (;;) {
    const generation = getResourceGeneration('mushaf:' + riwaya);
    const version = getPageVersion(riwaya, page);
    const cached = await read();
    throwIfAborted(signal);
    assertResourceGeneration('mushaf:' + riwaya, generation);
    if (version !== getPageVersion(riwaya, page)) continue;
    if (cached) recordCachedPage(riwaya, page);
    else recordMissingPage(riwaya, page);
    return cached;
  }
}
