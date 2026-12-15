import { type PaletteMode } from '@/constants/Colors';

/**
 * Ink-based word/verse highlight for the current mode (single-ink palette).
 */
export function getMushafHighlightColors(mode: PaletteMode) {
  return mode === 'dark'
    ? {
        word: 'rgba(255, 255, 255, 0.30)',
        verse: 'rgba(255, 255, 255, 0.12)',
      }
    : {
        word: 'rgba(0, 0, 0, 0.18)',
        verse: 'rgba(0, 0, 0, 0.07)',
      };
}
