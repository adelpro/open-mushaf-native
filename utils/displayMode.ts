export type ReaderDisplayMode = 'normal' | 'fullscreen' | 'immersive';

export const READER_DISPLAY_MODES: readonly ReaderDisplayMode[] = [
  'normal',
  'fullscreen',
  'immersive',
] as const;

export function sanitizeReaderDisplayMode(value: unknown): ReaderDisplayMode {
  if (value === 'normal' || value === 'fullscreen' || value === 'immersive') {
    return value;
  }
  return 'normal';
}

export function nextReaderDisplayMode(
  current: ReaderDisplayMode,
): ReaderDisplayMode {
  const safe = sanitizeReaderDisplayMode(current);
  switch (safe) {
    case 'normal':
      return 'fullscreen';
    case 'fullscreen':
      return 'immersive';
    case 'immersive':
      return 'normal';
  }
}

export function isBottomMenuVisibleForMode(mode: ReaderDisplayMode): boolean {
  return sanitizeReaderDisplayMode(mode) === 'normal';
}

export function isImmersiveDisplayMode(mode: ReaderDisplayMode): boolean {
  return sanitizeReaderDisplayMode(mode) === 'immersive';
}

export function getDisplayModeShortLabel(mode: ReaderDisplayMode): string {
  switch (sanitizeReaderDisplayMode(mode)) {
    case 'normal':
      return 'عادي';
    case 'fullscreen':
      return 'ملء الشاشة';
    case 'immersive':
      return 'غامر';
  }
}

export function getNextDisplayModeActionLabel(mode: ReaderDisplayMode): string {
  switch (sanitizeReaderDisplayMode(mode)) {
    case 'normal':
      return 'وضع ملء الشاشة';
    case 'fullscreen':
      return 'الوضع الغامر';
    case 'immersive':
      return 'الوضع العادي';
  }
}

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

export function isWebFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement as FullscreenElement | null;
  return Boolean(
    el &&
    (typeof el.requestFullscreen === 'function' ||
      typeof el.webkitRequestFullscreen === 'function'),
  );
}

export function isWebFullscreenActive(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDocument;
  return Boolean(doc.fullscreenElement ?? doc.webkitFullscreenElement);
}

/**
 * Enters browser fullscreen using the Web Fullscreen API.
 * Must be invoked from a direct user gesture (click/tap) so browsers allow it.
 */
export async function enterWebFullscreen(): Promise<boolean> {
  if (typeof document === 'undefined') return false;
  if (isWebFullscreenActive()) return true;
  const el = document.documentElement as FullscreenElement | null;
  if (!el) return false;
  try {
    if (typeof el.requestFullscreen === 'function') {
      await el.requestFullscreen();
      return true;
    }
    if (typeof el.webkitRequestFullscreen === 'function') {
      await el.webkitRequestFullscreen();
      return true;
    }
  } catch {
    // Ignore browser rejection (e.g. disallowed iframe or missing user gesture).
  }
  return false;
}

export async function exitWebFullscreen(): Promise<boolean> {
  if (typeof document === 'undefined') return false;
  if (!isWebFullscreenActive()) return true;
  const doc = document as FullscreenDocument;
  try {
    if (typeof doc.exitFullscreen === 'function') {
      await doc.exitFullscreen();
      return true;
    }
    if (typeof doc.webkitExitFullscreen === 'function') {
      await doc.webkitExitFullscreen();
      return true;
    }
  } catch {
    // Ignore errors when document is not active or already exited.
  }
  return false;
}
