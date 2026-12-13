import { gunzip, gunzipSync, gzip, gzipSync, strFromU8, strToU8 } from 'fflate';

/**
 * Checks whether a byte buffer begins with the standard RFC 1952 gzip header (`0x1f 0x8b`).
 */
export function isGzipBytes(bytes: Uint8Array): boolean {
  return bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
}

/**
 * Compresses a UTF-8 string into gzip bytes cleanly on both Native (Hermes/JSI) and Web.
 */
export function compressUtf8ToGzip(text: string): Uint8Array {
  return gzipSync(strToU8(text), { level: 1 });
}

/**
 * Compresses a UTF-8 string into gzip bytes asynchronously so large tafseer JSONs
 * do not block the JS thread.
 */
export function compressUtf8ToGzipAsync(text: string): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    gzip(strToU8(text), { level: 1 }, (err, data) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(data);
    });
  });
}

/**
 * Returns gzip-compressed bytes asynchronously without re-compressing if the
 * payload is already gzipped (e.g. `.json.gz` fetched directly from CDN).
 */
export function ensureGzipBytesAsync(bytes: Uint8Array): Promise<Uint8Array> {
  if (isGzipBytes(bytes)) {
    return Promise.resolve(bytes);
  }
  return new Promise((resolve, reject) => {
    gzip(bytes, { level: 1 }, (err, data) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(data);
    });
  });
}

/**
 * Decompresses gzip bytes back into a UTF-8 string, or decodes raw UTF-8 bytes
 * transparently when given uncompressed input (e.g. legacy cached files).
 */
export function decompressGzipToUtf8(bytes: Uint8Array): string {
  if (isGzipBytes(bytes)) {
    return strFromU8(gunzipSync(bytes));
  }
  return strFromU8(bytes);
}

/**
 * Asynchronously decompresses gzip bytes (or decodes plain UTF-8 bytes) into
 * a UTF-8 string without blocking the JS thread on multi-megabyte payloads.
 */
export function decompressGzipToUtf8Async(bytes: Uint8Array): Promise<string> {
  if (!isGzipBytes(bytes)) {
    return Promise.resolve(strFromU8(bytes));
  }
  return new Promise((resolve, reject) => {
    gunzip(bytes, (err, data) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(strFromU8(data));
    });
  });
}

/**
 * Decodes either gzip-compressed or plain UTF-8 JSON bytes into a parsed value.
 */
export function decodeMaybeGzipJson<T>(bytes: Uint8Array): T {
  return JSON.parse(decompressGzipToUtf8(bytes)) as T;
}
