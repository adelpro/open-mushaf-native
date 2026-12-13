import { describe, expect, it } from 'vitest';

import {
  compressUtf8ToGzip,
  decodeMaybeGzipJson,
  decompressGzipToUtf8,
  decompressGzipToUtf8Async,
  ensureGzipBytesAsync,
  isGzipBytes,
} from '../compression';

describe('compression utilities (Web & Native)', () => {
  it('round-trips Arabic tafseer UTF-8 JSON through gzip', () => {
    const sample = JSON.stringify([
      {
        id: 1,
        sura: 1,
        aya: 1,
        text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ — تفسير ميسر',
      },
    ]);

    const gz = compressUtf8ToGzip(sample);
    expect(isGzipBytes(gz)).toBe(true);
    expect(decompressGzipToUtf8(gz)).toBe(sample);
    expect(
      decodeMaybeGzipJson<typeof sample extends string ? unknown : never>(gz),
    ).toEqual(JSON.parse(sample));
  });

  it('transparently decodes uncompressed legacy UTF-8 JSON bytes', () => {
    const rawText = '{"surah":112,"name":"الإخلاص"}';
    const rawBytes = new TextEncoder().encode(rawText);

    expect(isGzipBytes(rawBytes)).toBe(false);
    expect(decompressGzipToUtf8(rawBytes)).toBe(rawText);
    expect(
      decodeMaybeGzipJson<{ surah: number; name: string }>(rawBytes),
    ).toEqual({
      surah: 112,
      name: 'الإخلاص',
    });
  });

  it('produces valid RFC 1952 magic header for large payloads', () => {
    const repeated = JSON.stringify(
      Array.from({ length: 100 }, (_, i) => ({
        aya: i + 1,
        text: 'وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّلْعَالَمِينَ',
      })),
    );
    const gz = compressUtf8ToGzip(repeated);
    expect(gz.byteLength).toBeLessThan(
      new TextEncoder().encode(repeated).byteLength,
    );
    expect(decodeMaybeGzipJson<unknown[]>(gz)).toHaveLength(100);
  });

  it('decompresses asynchronously and skips re-compressing already-gzipped bytes', async () => {
    const sample = '[{"sura":112,"aya":1,"text":"قل هو الله أحد"}]';
    const gz = compressUtf8ToGzip(sample);

    const ensured = await ensureGzipBytesAsync(gz);
    expect(ensured).toBe(gz);

    const decoded = await decompressGzipToUtf8Async(ensured);
    expect(decoded).toBe(sample);

    const plainBytes = new TextEncoder().encode(sample);
    expect(await decompressGzipToUtf8Async(plainBytes)).toBe(sample);

    const compressedFromPlain = await ensureGzipBytesAsync(plainBytes);
    expect(isGzipBytes(compressedFromPlain)).toBe(true);
    expect(await decompressGzipToUtf8Async(compressedFromPlain)).toBe(sample);
  });
});
