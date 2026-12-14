import { Directory, File, Paths } from 'expo-file-system';

function audioRootDir(): Directory {
  return new Directory(Paths.document, 'audio');
}

function normalizeRecitationId(recitationId: string | number): string {
  return String(recitationId).replace(/[^a-zA-Z0-9_-]/g, '_');
}

function recitationDir(recitationId: string | number): Directory {
  return new Directory(audioRootDir(), normalizeRecitationId(recitationId));
}

function trackFile(recitationId: string | number, surahNumber: number): File {
  const dir = recitationDir(recitationId);
  if (!dir.exists) dir.create({ intermediates: true });
  const name = `${String(surahNumber).padStart(3, '0')}.mp3`;
  return new File(dir, name);
}

export async function getCachedAudioUri(
  recitationId: string | number,
  surahNumber: number,
): Promise<string | null> {
  try {
    const dir = recitationDir(recitationId);
    if (!dir.exists) return null;
    const file = new File(dir, `${String(surahNumber).padStart(3, '0')}.mp3`);
    return file.info().exists ? file.uri : null;
  } catch {
    return null;
  }
}

const inFlightDownloads = new Map<string, Promise<string>>();

export async function cacheSurahAudio(
  recitationId: string | number,
  surahNumber: number,
  remoteUrl: string,
): Promise<string> {
  const existing = await getCachedAudioUri(recitationId, surahNumber);
  if (existing) return existing;

  const downloadKey = `${normalizeRecitationId(recitationId)}:${surahNumber}`;
  const inFlight = inFlightDownloads.get(downloadKey);
  if (inFlight) return inFlight;

  const promise = (async () => {
    const destination = trackFile(recitationId, surahNumber);
    const tmp = new File(
      destination.parentDirectory,
      `${destination.name}.tmp`,
    );
    try {
      if (tmp.exists) tmp.delete();
      await File.downloadFileAsync(remoteUrl, tmp, { idempotent: true });
      await tmp.move(destination);
      return destination.uri;
    } catch {
      try {
        if (tmp.exists) tmp.delete();
      } catch {
        // Ignore cleanup failures.
      }
      return remoteUrl;
    }
  })().finally(() => {
    if (inFlightDownloads.get(downloadKey) === promise) {
      inFlightDownloads.delete(downloadKey);
    }
  });

  inFlightDownloads.set(downloadKey, promise);
  return promise;
}

function directorySizeRecursive(dir: Directory): number {
  if (!dir.exists) return 0;
  let total = 0;
  for (const entry of dir.list()) {
    if (entry instanceof Directory) {
      total += directorySizeRecursive(entry);
    } else if (entry.info().exists) {
      total += entry.info().size ?? 0;
    }
  }
  return total;
}

export async function getAudioCacheSizeBytes(): Promise<number> {
  try {
    return directorySizeRecursive(audioRootDir());
  } catch {
    return 0;
  }
}

export async function clearAudioCache(): Promise<void> {
  try {
    const root = audioRootDir();
    if (root.exists) root.delete();
  } catch {
    // Ignore busy/missing cache errors.
  }
}
