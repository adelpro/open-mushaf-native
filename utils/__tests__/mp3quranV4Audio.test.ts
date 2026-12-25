import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  buildMp3QuranCdnAudioUrl,
  buildSurahAudioQualityUrl,
  buildSurahAudioUrl,
  FALLBACK_HAFS_RECITATIONS,
  FALLBACK_WARSH_RECITATIONS,
  findActiveAyahAtPosition,
  findActiveWordAtPosition,
  findStartMsForTarget,
  getFallbackRecitationsForFamily,
  groupWordsByAyah,
  parseMp3quranV4Words,
  storedFromMp3quranV4,
} from '../mp3quranV4Audio';

describe('mp3quranV4Audio helpers', () => {
  it('parses MP3Quran v4 word timings and drops basmala (ayah 0) and malformed spans', () => {
    const rows = [
      [0, 1, 0, 500, 1],
      [1, 1, 600, 1100, 1],
      [1, 2, 1100, 1700, 1],
      [1, 1, 1800, 2200, 2],
      [1, 3, 2500, 2400, 1],
      [2, 0, 100, 200, 1],
      ['bad', 1, 100, 200],
    ];

    const parsed = parseMp3quranV4Words(rows);
    expect(parsed).toEqual([
      { ayah: 1, word: 1, startMs: 600, endMs: 1100 },
      { ayah: 1, word: 2, startMs: 1100, endMs: 1700 },
      { ayah: 1, word: 1, startMs: 1800, endMs: 2200 },
    ]);
  });

  it('applies MP3Quran v4 word splits for Hafs 2:181, 8:6, and 13:37 only', () => {
    expect(storedFromMp3quranV4('2:181', 2)).toBe(2);
    expect(storedFromMp3quranV4('2:181', 3)).toBe(3);
    expect(storedFromMp3quranV4('2:181', 4)).toBe(3);
    expect(storedFromMp3quranV4('2:181', 5)).toBe(4);
    expect(storedFromMp3quranV4('8:6', 5)).toBe(4);
    expect(storedFromMp3quranV4('13:37', 9)).toBe(8);
    expect(storedFromMp3quranV4('1:1', 4)).toBe(4);
  });

  it('binary-searches active ayah and holds previous ayah across inter-ayah gaps', () => {
    const timings = [
      { ayah: 1, startMs: 1000, endMs: 4000 },
      { ayah: 2, startMs: 4500, endMs: 8000 },
      { ayah: 3, startMs: 8500, endMs: 12000 },
    ];

    expect(findActiveAyahAtPosition(timings, 200, 1)?.aya).toBe(1);
    expect(findActiveAyahAtPosition(timings, 4200, 1)?.aya).toBe(1);
    expect(findActiveAyahAtPosition(timings, 4500, 1)?.aya).toBe(2);
    expect(findActiveAyahAtPosition(timings, 9000, 1)?.aya).toBe(3);
  });

  it('tracks active word including repeated intervals, silence holds, and Hafs split mapping', () => {
    const words = parseMp3quranV4Words([
      [181, 2, 1000, 1500, 1],
      [181, 3, 1500, 2000, 1],
      [181, 4, 2000, 2500, 1],
      [181, 5, 2700, 3200, 1],
      [181, 3, 3500, 3900, 2],
    ]);
    const byAyah = groupWordsByAyah(words);

    // Provider word 4 in 2:181 maps to stored word 3 for Hafs
    expect(findActiveWordAtPosition(byAyah, 2, 181, 2100, true)?.position).toBe(
      3,
    );
    // Provider word 5 maps to stored word 4 for Hafs, vs raw 5 for Warsh
    expect(findActiveWordAtPosition(byAyah, 2, 181, 2800, true)?.position).toBe(
      4,
    );
    expect(
      findActiveWordAtPosition(byAyah, 2, 181, 2800, false)?.position,
    ).toBe(5);
    // Silence gap between 2500 and 2700 holds last started word (3)
    expect(findActiveWordAtPosition(byAyah, 2, 181, 2600, true)?.position).toBe(
      3,
    );
    // Repeated occurrence matches again
    expect(findActiveWordAtPosition(byAyah, 2, 181, 3600, true)?.position).toBe(
      3,
    );
  });

  it('resolves mid-ayah start position (e.g., Warsh page 86 4:44#15) and surah audio URL', () => {
    const wordsByAyah = groupWordsByAyah([
      { ayah: 44, word: 1, startMs: 10000, endMs: 10500 },
      { ayah: 44, word: 15, startMs: 18500, endMs: 19100 },
    ]);
    const track = {
      surahNumber: 4,
      ayahTimings: [{ ayah: 44, startMs: 10000, endMs: 25000 }],
      wordsByAyah,
    };

    expect(findStartMsForTarget(track, 'warsh', 44, 1)).toBe(10000);
    expect(findStartMsForTarget(track, 'warsh', 44, 15)).toBe(18500);

    expect(buildSurahAudioUrl(FALLBACK_HAFS_RECITATIONS[0], 2)).toBe(
      'https://server8.mp3quran.net/afs/002.mp3',
    );
    expect(buildSurahAudioUrl(FALLBACK_WARSH_RECITATIONS[0], 114)).toBe(
      'https://server11.mp3quran.net/qari/114.mp3',
    );
  });

  it('builds multi-quality URLs from the catalog base or canonical CDN', () => {
    const recitation = FALLBACK_HAFS_RECITATIONS[0];
    expect(buildSurahAudioQualityUrl(recitation, 2, 'original')).toBe(
      'https://server8.mp3quran.net/afs/002.mp3',
    );
    expect(buildSurahAudioQualityUrl(recitation, 2, 'mp3_64')).toBe(
      'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/002-64k.mp3',
    );
    expect(buildSurahAudioQualityUrl(recitation, 2, 'opus_48')).toBe(
      'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/002.opus',
    );
    expect(buildMp3QuranCdnAudioUrl('omar-kazabri/r1', 114, 'mp3_64')).toBe(
      'https://cdn.mp3quran.net/audio/omar-kazabri/r1/114-64k.mp3',
    );
  });

  it('returns riwaya-matched fallback recitations for every supported family', () => {
    const cases = [
      ['hafs', 'hafs_an_asim'],
      ['warsh', 'warsh_an_nafi'],
      ['qalun', 'qalun_an_nafi'],
      ['duri', 'duri_an_abu_amr'],
      ['susi', 'susi_an_abu_amr'],
      ['shubah', 'shubah_an_asim'],
      ['bazzi', 'bazzi_an_ibn_kathir'],
    ] as const;

    for (const [family, riwayahCode] of cases) {
      const list = getFallbackRecitationsForFamily(family);
      expect(list.length).toBeGreaterThan(0);
      expect(list.every((r) => r.riwayaFamily === family)).toBe(true);
      expect(list.every((r) => r.riwayahCode === riwayahCode)).toBe(true);
    }
  });
});

describe('fetchMp3QuranV4Recitations riwaya filtering', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('filters catalog entries strictly by the selected riwaya code', async () => {
    vi.resetModules();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          data: [
            {
              id: 221,
              code: 'mahmoud-husary/r5',
              reciter: { name: 'محمود خليل الحصري' },
              riwayahs: [{ code: 'hafs_an_asim', name: 'حَفْص عَن عَاصِم' }],
              audio: {
                base: 'https://server13.mp3quran.net/husr/Rewayat-Qalon-A-n-Nafi/',
              },
            },
            {
              id: 73,
              code: 'ali-hudhaifi/r2',
              reciter: { name: 'علي بن عبدالرحمن الحذيفي' },
              riwayahs: [{ code: 'qalun_an_nafi', name: 'قَالُون عَن نَافِع' }],
              audio: { base: 'https://server9.mp3quran.net/huthifi_qalon/' },
            },
            {
              id: 247,
              code: 'okasha-kameny/r2',
              reciter: { name: 'عكاشة كميني' },
              riwayahs: [
                {
                  code: 'bazzi_an_ibn_kathir',
                  name: 'البَزِّي عَن ابْن كَثِير',
                },
              ],
              audio: {
                base: 'https://server16.mp3quran.net/okasha/Rewayat-Albizi-A-n-Ibn-Katheer/',
              },
            },
          ],
          links: {},
        }),
      })),
    );

    const mod = await import('../mp3quranV4Audio');
    const qalunList = await mod.fetchMp3QuranV4Recitations('qalun');
    expect(qalunList.map((r) => r.code)).toEqual(['ali-hudhaifi/r2']);
    expect(qalunList[0].riwayaFamily).toBe('qalun');

    const bazziList = await mod.fetchMp3QuranV4Recitations('bazzi');
    expect(bazziList.map((r) => r.code)).toEqual(['okasha-kameny/r2']);
    expect(bazziList[0].riwayaFamily).toBe('bazzi');
  });
});
