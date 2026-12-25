import { describe, expect, it } from 'vitest';

import {
  DEFAULT_PAGE_FIT_MODE,
  getPageFitModeByIndex,
  getPageFitModeIndex,
  PAGE_FIT_DESCRIPTIONS,
  PAGE_FIT_LABELS,
  PAGE_FIT_MODES,
} from '../pageFitMode';

describe('pageFitMode helpers', () => {
  it('defaults to width and round-trips selection indices', () => {
    expect(DEFAULT_PAGE_FIT_MODE).toBe('width');
    expect(PAGE_FIT_MODES).toEqual(['width', 'height']);
    expect(PAGE_FIT_LABELS).toEqual(['حسب العرض', 'حسب الارتفاع']);
    expect(getPageFitModeIndex('width')).toBe(0);
    expect(getPageFitModeIndex('height')).toBe(1);
    expect(getPageFitModeByIndex(0)).toBe('width');
    expect(getPageFitModeByIndex(1)).toBe('height');
    expect(getPageFitModeByIndex(99)).toBe('width');
    expect(getPageFitModeByIndex(-1)).toBe('width');
  });

  it('provides an Arabic description for each mode', () => {
    expect(PAGE_FIT_DESCRIPTIONS.width).toContain('كامل العرض المتوفر');
    expect(PAGE_FIT_DESCRIPTIONS.height).toContain('كامل الارتفاع المتوفر');
  });
});
