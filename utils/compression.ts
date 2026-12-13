import { gunzipSync, gzipSync, strFromU8, strToU8 } from 'fflate';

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
  return gzipSync(strToU8(text), { level: 6 });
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
 * Decodes either gzip-compressed or plain UTF-8 JSON bytes into a parsed value.
 */
export function decodeMaybeGzipJson<T>(bytes: Uint8Array): T {
  return JSON.parse(decompressGzipToUtf8(bytes)) as T;
}
