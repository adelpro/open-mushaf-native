import {
  AUDIO_QUALITY_FILE_SUFFIX,
  type AudioStreamQuality,
} from '../audioQuality';

const AUDIO_CACHE_NAME = 'itqan-audio-cache-v1';

function normalizeRecitationId(recitationId: string | number): string {
  return String(recitationId).replace(/[^a-zA-Z0-9_-]/g, '_');
}

function cacheKeyUrl(
  recitationId: string | number,
  surahNumber: number,
  quality: AudioStreamQuality,
): string {
  const fileName = `${String(surahNumber).padStart(3, '0')}${AUDIO_QUALITY_FILE_SUFFIX[quality]}`;
  return `https://audio-cache.openmushaf.local/${normalizeRecitationId(recitationId)}/${fileName}`;
}

async function openAudioCache(): Promise<Cache | null> {
  if (typeof caches === 'undefined') return null;
  try {
    return await caches.open(AUDIO_CACHE_NAME);
  } catch {
    return null;
  }
}

export async function getCachedAudioUri(
  recitationId: string | number,
  surahNumber: number,
  quality: AudioStreamQuality = 'original',
): Promise<string | null> {
  const cache = await openAudioCache();
  if (!cache) return null;
  const match = await cache.match(
    cacheKeyUrl(recitationId, surahNumber, quality),
  );
  if (!match) return null;
  const blob = await match.blob();
  return URL.createObjectURL(blob);
}

export async function cacheSurahAudio(
  recitationId: string | number,
  surahNumber: number,
  remoteUrl: string,
  quality: AudioStreamQuality = 'original',
): Promise<string> {
  try {
    const cache = await openAudioCache();
    if (!cache) return remoteUrl;

    const key = cacheKeyUrl(recitationId, surahNumber, quality);
    const existing = await cache.match(key);
    if (existing) {
      const blob = await existing.blob();
      return URL.createObjectURL(blob);
    }

    const res = await fetch(remoteUrl);
    if (!res.ok) return remoteUrl;
    await cache.put(key, res);
  } catch {
    // Best-effort offline cache; streaming falls back to remoteUrl.
  }
  return remoteUrl;
}

export async function getAudioCacheSizeBytes(): Promise<number> {
  const cache = await openAudioCache();
  if (!cache) return 0;
  const requests = await cache.keys();
  let total = 0;
  for (const req of requests) {
    const res = await cache.match(req);
    if (!res) continue;
    const buf = await res.clone().arrayBuffer();
    total += buf.byteLength;
  }
  return total;
}

export async function clearAudioCache(): Promise<void> {
  if (typeof caches === 'undefined') return;
  await caches.delete(AUDIO_CACHE_NAME);
}
