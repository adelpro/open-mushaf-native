/**
 * Shared types for the offline-download module.
 */

import type { TafseerKey } from '@/constants/TafseerCdn';

/** A resource the user can download for offline reading. */
export type DownloadableResource = { kind: 'tafseer'; key: TafseerKey };

/** Stable string key for the resource, suitable as a Map/Record key or atom lookup. */
export type ResourceKey = `tafseer:${TafseerKey}`;

export function resourceKeyOf(r: DownloadableResource): ResourceKey {
  return `tafseer:${r.key}`;
}

export function resourceLabel(r: DownloadableResource): string {
  return r.key;
}

/** Status of a download in flight or completed. */
export type DownloadStatus =
  'idle' | 'queued' | 'downloading' | 'done' | 'error' | 'cancelled';

/** Per-resource progress reported by the downloader. */
export interface DownloadProgress {
  /** Number of items downloaded (0/1 for tafseer). */
  downloaded: number;
  /** Total items (1 for tafseer). */
  total: number;
  status: DownloadStatus;
  /** Bytes downloaded so far, when known. */
  bytes?: number;
  error?: string;
}

/** Aggregated bytes used by offline downloads. */
export interface SizeSnapshot {
  totalBytes: number;
  byTafseer: Partial<Record<TafseerKey, number>>;
}

/** Live progress keyed by resource key. */
export type ProgressMap = Partial<Record<ResourceKey, DownloadProgress>>;
