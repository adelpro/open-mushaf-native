import { describe, expect, it } from 'vitest';

import {
  COMPACT_CONTENT_MAX_WIDTH,
  EXPANDED_CONTENT_MAX_WIDTH,
  EXPANDED_MIN_WIDTH,
  getContentMaxWidth,
  getSizeClass,
  MEDIUM_MIN_WIDTH,
} from '../responsiveLayout';

describe('responsiveLayout', () => {
  it('classifies folded phones as compact, inner portrait windows as medium, and unfolded/tablet windows as expanded', () => {
    expect(MEDIUM_MIN_WIDTH).toBe(600);
    expect(EXPANDED_MIN_WIDTH).toBe(840);
    expect(getSizeClass(0)).toBe('compact');
    expect(getSizeClass(390)).toBe('compact'); // folded phone
    expect(getSizeClass(599)).toBe('compact');
    expect(getSizeClass(600)).toBe('medium'); // inner fold portrait window
    expect(getSizeClass(700)).toBe('medium');
    expect(getSizeClass(839)).toBe('medium');
    expect(getSizeClass(840)).toBe('expanded'); // inner fold landscape / tablet
    expect(getSizeClass(1280)).toBe('expanded');
  });

  it('keeps the compact cap on compact/medium windows and relaxes it on expanded windows', () => {
    expect(COMPACT_CONTENT_MAX_WIDTH).toBe(640);
    expect(EXPANDED_CONTENT_MAX_WIDTH).toBe(960);
    expect(getContentMaxWidth(390)).toBe(640);
    expect(getContentMaxWidth(700)).toBe(640);
    expect(getContentMaxWidth(840)).toBe(960);
    expect(getContentMaxWidth(2208)).toBe(960);
  });
});
