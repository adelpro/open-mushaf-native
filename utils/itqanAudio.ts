export const ITQAN_CMS_BASE_URL = 'https://api.cms.itqan.dev';

export interface ItqanRecitation {
  id: number;
  name: string;
  reciterName: string;
  riwayahName: string;
  timingLevel: 'word' | 'ayah' | string;
}

export interface ItqanAyahTiming {
  ayahKey: string;
  startMs: number;
  endMs: number;
  durationMs: number;
}

export interface ItqanSurahTrack {
  surahNumber: number;
  surahName: string;
  audioUrl: string;
  durationMs: number;
  ayahsTimings: ItqanAyahTiming[];
}

export interface ActiveAyahMatch {
  surah: number;
  aya: number;
  ayahKey: string;
  index: number;
  timing: ItqanAyahTiming;
}

export const FALLBACK_ITQAN_RECITATIONS: ItqanRecitation[] = [
  {
    id: 11,
    name: 'مصحف القارئ بدر التركي',
    reciterName: 'بدر التركي',
    riwayahName: 'حفص عن عاصم',
    timingLevel: 'word',
  },
  {
    id: 12,
    name: 'مصحف القارئ ماجد الزامل',
    reciterName: 'ماجد الزامل',
    riwayahName: 'حفص عن عاصم',
    timingLevel: 'ayah',
  },
  {
    id: 15,
    name: 'مصحف القارئ ناصر العصفور',
    reciterName: 'ناصر العصفور',
    riwayahName: 'حفص عن عاصم',
    timingLevel: 'ayah',
  },
];

let cachedRecitations: ItqanRecitation[] | null = null;
const surahTrackCache = new Map<string, ItqanSurahTrack>();

export function parseAyahKey(
  ayahKey: string,
): { surah: number; aya: number } | null {
  const parts = ayahKey.trim().split(':');
  if (parts.length !== 2) return null;
  const surah = Number(parts[0]);
  const aya = Number(parts[1]);
  if (
    !Number.isInteger(surah) ||
    !Number.isInteger(aya) ||
    surah < 1 ||
    aya < 1
  ) {
    return null;
  }
  return { surah, aya };
}

export function findActiveAyahAtPosition(
  timings: ItqanAyahTiming[],
  positionMs: number,
): ActiveAyahMatch | null {
  if (!timings.length) return null;

  for (let i = 0; i < timings.length; i++) {
    const timing = timings[i];
    if (positionMs >= timing.startMs && positionMs < timing.endMs) {
      const parsed = parseAyahKey(timing.ayahKey);
      if (!parsed) return null;
      return {
        surah: parsed.surah,
        aya: parsed.aya,
        ayahKey: timing.ayahKey,
        index: i,
        timing,
      };
    }
  }

  return null;
}

type RawRecitationItem = {
  id: number;
  name?: string;
  reciter?: { name?: string };
  riwayah?: { name?: string };
  timing_level?: string;
};

type RawSurahTrackItem = {
  surah_number: number;
  surah_name?: string;
  audio_url: string;
  duration_ms?: number;
  ayahs_timings?: {
    ayah_key: string;
    start_ms: number;
    end_ms: number;
    duration_ms: number;
  }[];
};

export async function fetchItqanRecitations(): Promise<ItqanRecitation[]> {
  if (cachedRecitations) return cachedRecitations;

  try {
    const res = await fetch(`${ITQAN_CMS_BASE_URL}/recitations/?page_size=50`, {
      headers: { 'Accept-Language': 'ar' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as { results?: RawRecitationItem[] };
    const list: ItqanRecitation[] = (data.results ?? [])
      .filter((item) => typeof item.id === 'number')
      .map((item) => ({
        id: item.id,
        name: item.name ?? item.reciter?.name ?? `قارئ ${item.id}`,
        reciterName: item.reciter?.name ?? item.name ?? `قارئ ${item.id}`,
        riwayahName: item.riwayah?.name ?? 'حفص عن عاصم',
        timingLevel: item.timing_level ?? 'ayah',
      }));

    if (list.length > 0) {
      cachedRecitations = list;
      return list;
    }
  } catch {
    // Fall back to verified built-in recitations when offline or rate-limited.
  }

  return FALLBACK_ITQAN_RECITATIONS;
}

export async function fetchItqanSurahTrack(
  recitationId: number,
  surahNumber: number,
): Promise<ItqanSurahTrack> {
  const cacheKey = `${recitationId}:${surahNumber}`;
  const cached = surahTrackCache.get(cacheKey);
  if (cached) return cached;

  const url = `${ITQAN_CMS_BASE_URL}/recitations/${recitationId}/?page=${surahNumber}&page_size=1`;
  const res = await fetch(url, {
    headers: { 'Accept-Language': 'ar' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching track ${surahNumber}`);
  }

  const data = (await res.json()) as { results?: RawSurahTrackItem[] };
  const raw = data.results?.[0];
  if (!raw || !raw.audio_url) {
    throw new Error(`Track data missing for surah ${surahNumber}`);
  }

  const track: ItqanSurahTrack = {
    surahNumber: raw.surah_number ?? surahNumber,
    surahName: raw.surah_name ?? `سورة ${surahNumber}`,
    audioUrl: raw.audio_url,
    durationMs: raw.duration_ms ?? 0,
    ayahsTimings: (raw.ayahs_timings ?? []).map((t) => ({
      ayahKey: t.ayah_key,
      startMs: t.start_ms,
      endMs: t.end_ms,
      durationMs: t.duration_ms,
    })),
  };

  surahTrackCache.set(cacheKey, track);
  return track;
}
