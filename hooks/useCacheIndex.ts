import { useSyncExternalStore } from 'react';

import {
  getCacheIndex,
  getServerCacheIndex,
  subscribeCacheIndex,
} from '@/utils/downloads/cacheState';
export function useCacheIndex() {
  return useSyncExternalStore(
    subscribeCacheIndex,
    getCacheIndex,
    getServerCacheIndex,
  );
}
