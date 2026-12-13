import { Platform } from 'react-native';

import * as nativeImpl from './audioCache.native';
import * as webImpl from './audioCache.web';

const impl = Platform.OS === 'web' ? webImpl : nativeImpl;

export const getCachedAudioUri = impl.getCachedAudioUri;
export const cacheSurahAudio = impl.cacheSurahAudio;
export const getAudioCacheSizeBytes = impl.getAudioCacheSizeBytes;
export const clearAudioCache = impl.clearAudioCache;
