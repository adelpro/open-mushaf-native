import { describe, expect, it } from 'vitest';

import {
  clampMushafTextScale,
  getMaxSafeTextScale,
  getMushafPageBox,
  getSharedFitScale,
  MUSHAF_PAGE_RATIO,
  MUSHAF_VERTICAL_PADDING,
  shouldFillMushafHeight,
  shouldScrollMushafVertically,
} from '../mushafScale';

describe('mushafScale', () => {
  it('computes the centered 0.7-ratio page box inside a pane', () => {
    expect(MUSHAF_PAGE_RATIO).toBe(0.7);
    expect(MUSHAF_VERTICAL_PADDING).toBe(0.05);
    // width-limited portrait pane: page height = width / 0.7
    expect(getMushafPageBox(390, 800)).toEqual({
      width: 390,
      height: 390 / 0.7,
    });
    // height-limited landscape/spread pane: page width = height * 0.7
    expect(getMushafPageBox(457, 400)).toEqual({ width: 280, height: 400 });
    // ratio: false fills the full pane in any orientation
    expect(getMushafPageBox(390, 800, false)).toEqual({
      width: 390,
      height: 800,
    });
    expect(getMushafPageBox(844, 390, false)).toEqual({
      width: 844,
      height: 390,
    });
  });

  it('fills tall panes, scrolls landscape panes, and keeps portrait printed boxes', () => {
    expect(shouldFillMushafHeight(390, 800)).toBe(true);
    expect(shouldFillMushafHeight(700, 700)).toBe(false);
    expect(shouldFillMushafHeight(457, 400)).toBe(false);
    expect(shouldFillMushafHeight(0, 800)).toBe(false);

    expect(shouldScrollMushafVertically(390, 800)).toBe(false);
    expect(shouldScrollMushafVertically(768, 1024)).toBe(false);
    expect(shouldScrollMushafVertically(700, 700)).toBe(false);
    expect(shouldScrollMushafVertically(457, 400)).toBe(true);
    expect(shouldScrollMushafVertically(844, 390)).toBe(true);
    expect(shouldScrollMushafVertically(0, 800)).toBe(false);
    expect(shouldScrollMushafVertically(800, 0)).toBe(false);
  });

  it('clamps the text scale against the full-height page box when filling', () => {
    expect(getMaxSafeTextScale(390, 800, false)).toBeCloseTo(1 / 0.9, 5);
    expect(clampMushafTextScale(1.1, 390, 800, false)).toBeCloseTo(1.1, 5);
    expect(clampMushafTextScale(1.3, 390, 800, false)).toBeCloseTo(1 / 0.9, 5);
  });

  it('keeps the default 1.10 scale on portrait phone and height-limited panes', () => {
    const portraitMax = 800 / (0.9 * (390 / 0.7));
    expect(getMaxSafeTextScale(390, 800)).toBeCloseTo(portraitMax, 5);
    expect(clampMushafTextScale(1.1, 390, 800)).toBeCloseTo(1.1, 5);
    expect(clampMushafTextScale(1.1, 457, 400)).toBeCloseTo(1.1, 5);
    expect(clampMushafTextScale(0.95, 390, 800)).toBeCloseTo(0.95, 5);
  });

  it('clamps oversized scales so the first/last line stay inside the pane', () => {
    expect(clampMushafTextScale(1.5, 457, 400)).toBeCloseTo(1 / 0.9, 5);
    expect(clampMushafTextScale(1.5, 840, 400)).toBeCloseTo(1 / 0.9, 5);
    expect(clampMushafTextScale(1.8, 390, 800)).toBeCloseTo(
      800 / (0.9 * (390 / 0.7)),
      5,
    );
  });

  it('falls back to the requested scale before the pane has been measured', () => {
    expect(clampMushafTextScale(1.1, 0, 0)).toBe(1.1);
    expect(clampMushafTextScale(1.3, 0, 0)).toBe(1.3);
  });

  it('returns the minimum measured fit scale for a two-page spread only', () => {
    expect(getSharedFitScale([3, 4], {})).toBeUndefined();
    expect(getSharedFitScale([3, 4], { 3: 0.9 })).toBeUndefined();
    expect(getSharedFitScale([3, 4], { 3: 0.9, 4: 0.82 })).toBe(0.82);
    expect(getSharedFitScale([3, 4], { 3: 0.82, 4: 0.9 })).toBe(0.82);
    expect(getSharedFitScale([5], { 5: 0.9 })).toBeUndefined();
  });
});
