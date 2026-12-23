import { describe, expect, it } from 'vitest';

import {
  getDisplayModeShortLabel,
  getNextDisplayModeActionLabel,
  isBottomMenuVisibleForMode,
  isImmersiveDisplayMode,
  nextReaderDisplayMode,
  sanitizeReaderDisplayMode,
} from '@/utils/displayMode';

describe('displayMode', () => {
  it('cycles normal -> fullscreen -> immersive -> normal', () => {
    expect(nextReaderDisplayMode('normal')).toBe('fullscreen');
    expect(nextReaderDisplayMode('fullscreen')).toBe('immersive');
    expect(nextReaderDisplayMode('immersive')).toBe('normal');
  });

  it('sanitizes unknown persisted values to normal', () => {
    expect(sanitizeReaderDisplayMode('fullscreen')).toBe('fullscreen');
    expect(sanitizeReaderDisplayMode('immersive')).toBe('immersive');
    expect(sanitizeReaderDisplayMode('invalid')).toBe('normal');
    expect(sanitizeReaderDisplayMode(null)).toBe('normal');
  });

  it('derives bottom menu and immersive flags from display mode', () => {
    expect(isBottomMenuVisibleForMode('normal')).toBe(true);
    expect(isBottomMenuVisibleForMode('fullscreen')).toBe(false);
    expect(isBottomMenuVisibleForMode('immersive')).toBe(false);

    expect(isImmersiveDisplayMode('normal')).toBe(false);
    expect(isImmersiveDisplayMode('fullscreen')).toBe(false);
    expect(isImmersiveDisplayMode('immersive')).toBe(true);
  });

  it('returns Arabic labels for current mode and next transition', () => {
    expect(getDisplayModeShortLabel('normal')).toBe('عادي');
    expect(getDisplayModeShortLabel('fullscreen')).toBe('ملء الشاشة');
    expect(getDisplayModeShortLabel('immersive')).toBe('غامر');

    expect(getNextDisplayModeActionLabel('normal')).toBe('وضع ملء الشاشة');
    expect(getNextDisplayModeActionLabel('fullscreen')).toBe('الوضع الغامر');
    expect(getNextDisplayModeActionLabel('immersive')).toBe('الوضع العادي');
  });
});
