import { StyleSheet } from 'react-native';

import { describe, expect, it, vi } from 'vitest';

import { layoutDirectionStyle } from '../layoutDirection';

describe('layoutDirectionStyle', () => {
  it('returns writingDirection on web', () => {
    expect(layoutDirectionStyle('ltr', 'web')).toEqual({
      writingDirection: 'ltr',
    });
    expect(layoutDirectionStyle('rtl', 'web')).toEqual({
      writingDirection: 'rtl',
    });
  });

  it('returns direction on native platforms', () => {
    expect(layoutDirectionStyle('ltr', 'android')).toEqual({
      direction: 'ltr',
    });
    expect(layoutDirectionStyle('rtl', 'ios')).toEqual({ direction: 'rtl' });
  });

  it('does not trigger react-native-web StyleSheet.create errors', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      StyleSheet.create({
        ltr: { ...layoutDirectionStyle('ltr', 'web') },
        rtl: { ...layoutDirectionStyle('rtl', 'web') },
      });
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });
});
