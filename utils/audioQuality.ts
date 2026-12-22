export type AudioStreamQuality = 'original' | 'mp3_64' | 'opus_48';

export const DEFAULT_AUDIO_STREAM_QUALITY: AudioStreamQuality = 'original';

export const AUDIO_STREAM_QUALITIES: readonly AudioStreamQuality[] = [
  'original',
  'mp3_64',
  'opus_48',
];

/** File suffix used by the MP3Quran CDN and the local audio cache. */
export const AUDIO_QUALITY_FILE_SUFFIX: Record<AudioStreamQuality, string> = {
  original: '.mp3',
  mp3_64: '-64k.mp3',
  opus_48: '.opus',
};

/**
 * Opus (Ogg) is supported by Android Media3 and Chromium/Firefox, but AVPlayer
 * on iOS does not reliably open Ogg Opus, so iOS stays on the MP3 tiers.
 */
export function getAvailableStreamQualities(
  platform: string,
): AudioStreamQuality[] {
  return platform === 'ios'
    ? ['original', 'mp3_64']
    : ['original', 'mp3_64', 'opus_48'];
}

export function getNextStreamQuality(
  current: AudioStreamQuality,
  platform: string,
): AudioStreamQuality {
  const available = getAvailableStreamQualities(platform);
  const index = available.indexOf(current);
  return available[(index + 1) % available.length] ?? 'original';
}
