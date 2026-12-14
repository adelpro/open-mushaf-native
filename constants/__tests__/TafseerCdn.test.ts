import { afterEach, describe, expect, it, vi } from 'vitest';

import { compressUtf8ToGzip } from '@/utils/compression';

import {
  AYAH_TAFSEERS_LIST,
  fetchTafseerPayload,
  QURAN_WORDS_FALLBACK_URL,
  quranTafseerUrl,
  quranTafseerUrls,
  TAFSEER_CDN_BASE,
  TAFSEER_FALLBACK_CDN_BASE,
  TAFSEERS_LIST,
  WORD_TAFSEERS_LIST,
} from '../TafseerCdn';

describe('TafseerCdn compressed .json.gz routing and fallback', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('routes all tafseer books to .json.gz on jsDelivr with raw .json fallback', () => {
    expect(quranTafseerUrl('tabary')).toBe(
      `${TAFSEER_CDN_BASE}/tabary.json.gz`,
    );
    expect(quranTafseerUrl('muyassar')).toBe(
      `${TAFSEER_CDN_BASE}/muyassar.json.gz`,
    );
    expect(quranTafseerUrls('tabary')).toEqual([
      `${TAFSEER_CDN_BASE}/tabary.json.gz`,
      `${TAFSEER_FALLBACK_CDN_BASE}/tabary.json`,
    ]);
    expect(quranTafseerUrls('quran-words')).toEqual([
      `${TAFSEER_CDN_BASE}/quran-words.json.gz`,
      QURAN_WORDS_FALLBACK_URL,
    ]);
  });

  it('exposes word-capable and ayah-capable tafseer lists including restored waseet', () => {
    expect(TAFSEERS_LIST).toHaveLength(12);
    expect(WORD_TAFSEERS_LIST).toEqual(['quran-words', 'earab', 'maany']);
    expect(AYAH_TAFSEERS_LIST).toContain('muyassar');
    expect(AYAH_TAFSEERS_LIST).toContain('quran-words');
    expect(AYAH_TAFSEERS_LIST).toContain('waseet');
    expect(quranTafseerUrl('waseet')).toBe(
      `${TAFSEER_CDN_BASE}/waseet.json.gz`,
    );
  });

  it('decompresses a gzipped .json.gz response via fflate and returns raw bytes + text', async () => {
    const sample = JSON.stringify([
      { id: 1, sura: 1, aya: 1, text: 'تفسير الفاتحة' },
    ]);
    const gz = compressUtf8ToGzip(sample);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(new Uint8Array(gz), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const payload = await fetchTafseerPayload('tabary');

    expect(payload.text).toBe(sample);
    expect(payload.bytes).toEqual(gz);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `${TAFSEER_CDN_BASE}/tabary.json.gz`,
    );
  });

  it('falls back to raw .json when .json.gz returns 404 or 403', async () => {
    const sample = '[{"sura":1,"aya":1,"text":"ok"}]';
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response('Not Found', { status: 404, statusText: 'Not Found' }),
      )
      .mockResolvedValueOnce(new Response(sample, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    const payload = await fetchTafseerPayload('muyassar');

    expect(payload.text).toBe(sample);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `${TAFSEER_CDN_BASE}/muyassar.json.gz`,
    );
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      `${TAFSEER_FALLBACK_CDN_BASE}/muyassar.json`,
    );
  });
});
