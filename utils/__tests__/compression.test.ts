import { describe, expect, it } from 'vitest';

import {
  compressUtf8ToGzip,
  decodeMaybeGzipJson,
  decompressGzipToUtf8,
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
});
