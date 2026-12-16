export type WindowSizeClass = 'compact' | 'medium' | 'expanded';

export const MEDIUM_MIN_WIDTH = 600;
export const EXPANDED_MIN_WIDTH = 840;
export const COMPACT_CONTENT_MAX_WIDTH = 640;
export const EXPANDED_CONTENT_MAX_WIDTH = 960;

/**
 * Material 3-style window size classes driven purely by useWindowDimensions().
 * Foldable posture/angle never feeds layout decisions; only live width/height do.
 */
export function getSizeClass(width: number): WindowSizeClass {
  if (width >= EXPANDED_MIN_WIDTH) return 'expanded';
  if (width >= MEDIUM_MIN_WIDTH) return 'medium';
  return 'compact';
}

export function getContentMaxWidth(width: number): number {
  return getSizeClass(width) === 'expanded'
    ? EXPANDED_CONTENT_MAX_WIDTH
    : COMPACT_CONTENT_MAX_WIDTH;
}
