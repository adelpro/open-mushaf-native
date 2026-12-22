/**
 * Public entrypoint for the offline-download module.
 */

import { Platform } from 'react-native';

import * as nativeImpl from './downloads.native';
import * as webImpl from './downloads.web';

const impl = Platform.OS === 'web' ? webImpl : nativeImpl;

export const isTafseerCached = impl.isTafseerCached;
export const readTafseerFromDisk = impl.readTafseerFromDisk;
export const persistTafseer = impl.persistTafseer;
export const persistTafseerBytes = impl.persistTafseerBytes;
export const downloadTafseer = impl.downloadTafseer;
export const getTafseerFileSizeBytes = impl.getTafseerFileSizeBytes;
export const deleteTafseer = impl.deleteTafseer;
export const getStorageSnapshot = impl.getStorageSnapshot;

export {
  cacheSurahAudio,
  clearAudioCache,
  getAudioCacheSizeBytes,
  getCachedAudioUri,
} from './audioCache';

export { TAFSEER_SIZE_ESTIMATE_BYTES, formatBytes } from './shared';

export type {
  DownloadableResource,
  ResourceKey,
  DownloadStatus,
  DownloadProgress,
  SizeSnapshot,
} from './types';

export { resourceKeyOf, resourceLabel } from './types';
