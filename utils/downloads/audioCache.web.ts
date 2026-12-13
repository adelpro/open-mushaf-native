const AUDIO_CACHE_NAME = 'itqan-audio-cache-v1';

function cacheKeyUrl(recitationId: number, surahNumber: number): string {
  return `https://audio-cache.openmushaf.local/${recitationId}/${String(surahNumber).padStart(3, '0')}.mp3`;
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
  recitationId: number,
  surahNumber: number,
): Promise<string | null> {
  const cache = await openAudioCache();
  if (!cache) return null;
  const match = await cache.match(cacheKeyUrl(recitationId, surahNumber));
  if (!match) return null;
  const blob = await match.blob();
  return URL.createObjectURL(blob);
}

export async function cacheSurahAudio(
  recitationId: number,
  surahNumber: number,
  remoteUrl: string,
): Promise<string> {
  try {
    const cache = await openAudioCache();
    if (!cache) return remoteUrl;

    const key = cacheKeyUrl(recitationId, surahNumber);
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
