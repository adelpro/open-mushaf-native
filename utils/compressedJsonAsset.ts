import { Platform } from 'react-native';

import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';

import { decodeMaybeGzipJson } from './compression';

/**
 * Loads and parses a bundled `.json.gz` asset across Native (iOS/Android) and Web.
 * Avoids bundling multi-megabyte JSON modules inline in the JS bundle.
 */
export async function loadCompressedJsonAsset<T>(
  assetModule: number,
): Promise<T> {
  const asset = Asset.fromModule(assetModule);

  if (!asset.localUri && !asset.uri) {
    await asset.downloadAsync();
  }

  if (Platform.OS === 'web') {
    if (typeof fetch === 'undefined') {
      throw new Error('Fetch is unavailable during SSR');
    }
    const targetUri = asset.localUri ?? asset.uri;
    const response = await fetch(targetUri);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} loading compressed asset`);
    }
    const buffer = await response.arrayBuffer();
    return decodeMaybeGzipJson<T>(new Uint8Array(buffer));
  }

  if (!asset.localUri) {
    await asset.downloadAsync();
  }

  const fileUri = asset.localUri ?? asset.uri;
  if (!fileUri) {
    throw new Error('Compressed asset URI is unavailable');
  }

  // On Android in release builds, bundled raw assets may be served from an asset://
  // or http:// URI rather than file://; fetch handles non-file URIs cleanly too.
  if (fileUri.startsWith('http://') || fileUri.startsWith('https://')) {
    const response = await fetch(fileUri);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} fetching compressed asset`);
    }
    return decodeMaybeGzipJson<T>(new Uint8Array(await response.arrayBuffer()));
  }

  const file = new File(fileUri);
  const bytes = await file.bytes();
  return decodeMaybeGzipJson<T>(bytes);
}
