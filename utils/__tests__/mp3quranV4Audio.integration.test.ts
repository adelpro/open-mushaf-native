import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  getAvailableStreamQualities,
  getNextStreamQuality,
} from '../audioQuality';

describe('audioQuality helpers', () => {
  it('cycles through all tiers on Android/web and skips Opus on iOS', () => {
    expect(getNextStreamQuality('original', 'android')).toBe('mp3_64');
    expect(getNextStreamQuality('mp3_64', 'android')).toBe('opus_48');
    expect(getNextStreamQuality('opus_48', 'android')).toBe('original');
    expect(getAvailableStreamQualities('ios')).toEqual(['original', 'mp3_64']);
    expect(getNextStreamQuality('mp3_64', 'ios')).toBe('original');
  });
});

describe('fetchMp3QuranV4SurahTrack', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
    delete process.env.EXPO_PUBLIC_MP3QURAN_V4_BASE_URL;
  });

  it('uses the v4 surah endpoint and env base URL for quality tiers', async () => {
    process.env.EXPO_PUBLIC_MP3QURAN_V4_BASE_URL =
      'https://api.example.test/v4/';
    vi.resetModules();
    const mod = await import('../mp3quranV4Audio');
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/ayah-timings')) {
        return new Response(
          JSON.stringify({
            data: { ayahs: [[1, 1000, 2000]] },
          }),
          { status: 200 },
        );
      }
      if (url.endsWith('/word-timings')) {
        return new Response(
          JSON.stringify({
            data: { words: [[1, 1, 1000, 2000, 1]] },
          }),
          { status: 200 },
        );
      }
      if (url.endsWith('/surahs/1')) {
        return new Response(
          JSON.stringify({
            data: {
              surah: 1,
              duration_ms: 5000,
              timings: ['ayah', 'word'],
              files: {
                original: {
                  url: 'https://cdn.example.test/orig.mp3',
                  bytes: 100,
                  sha256: null,
                  bitrate_kbps: 128,
                },
                mp3_64: {
                  url: 'https://cdn.example.test/orig-64k.mp3',
                  bytes: 50,
                  sha256: null,
                  bitrate_kbps: 64,
                },
              },
            },
          }),
          { status: 200 },
        );
      }
      return new Response('not found', { status: 404 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const track = await mod.fetchMp3QuranV4SurahTrack(
      mod.FALLBACK_HAFS_RECITATIONS[0],
      1,
      'الفاتحة',
    );

    expect(track.audioFiles.original.url).toBe(
      'https://cdn.example.test/orig.mp3',
    );
    expect(track.audioFiles.mp3_64.url).toBe(
      'https://cdn.example.test/orig-64k.mp3',
    );
    expect(track.audioFiles.opus_48.url).toBe(
      'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/001.opus',
    );
    expect(track.audioUrl).toBe('https://cdn.example.test/orig.mp3');
    expect(track.durationMs).toBe(5000);
    expect(track.ayahTimings).toEqual([
      { ayah: 1, startMs: 1000, endMs: 2000 },
    ]);
    const calledUrls = fetchMock.mock.calls.map(([input]) => String(input));
    expect(calledUrls).toContain(
      'https://api.example.test/v4/recitations/mishary-alafasy/r1/surahs/1',
    );
    expect(calledUrls.some((url) => url.includes('api.mp3quran.net'))).toBe(
      false,
    );
  });
});
