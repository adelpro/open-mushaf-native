let lastWordLongPressAt = 0;

/**
 * Records the timestamp of a Mushaf word long-press so an immediately
 * following press-release event on an outer container does not toggle the TopMenu.
 */
export function markWordLongPress(): void {
  lastWordLongPressAt = Date.now();
}

/**
 * Returns `true` if a word long-press occurred within `windowMs` milliseconds.
 */
export function wasRecentWordLongPress(windowMs = 450): boolean {
  return Date.now() - lastWordLongPressAt < windowMs;
}
