import { describe, expect, it } from 'vitest';

import {
  getVerticalRowCount,
  getVerticalRowIndexForPage,
  getVerticalRowMetrics,
  getVerticalRowPages,
  resolvePrimaryVisiblePage,
  resolvePrimaryVisibleRowIndex,
  resolveVerticalRowForOffset,
} from '../verticalReading';

describe('resolvePrimaryVisiblePage', () => {
  it('returns null when there are no viewable items', () => {
    expect(resolvePrimaryVisiblePage([])).toBeNull();
  });

  it('returns null when no item has a valid index', () => {
    expect(
      resolvePrimaryVisiblePage([{ index: null }, { index: undefined }]),
    ).toBeNull();
  });

  it('resolves the lowest-index viewable item as the primary page', () => {
    expect(
      resolvePrimaryVisiblePage([{ index: 4 }, { index: 3 }, { index: 5 }]),
    ).toBe(4);
  });

  it('ignores items without an index when a valid one exists', () => {
    expect(resolvePrimaryVisiblePage([{ index: null }, { index: 0 }])).toBe(1);
  });

  it('maps a single viewable item to its 1-based page number', () => {
    expect(resolvePrimaryVisiblePage([{ index: 10 }])).toBe(11);
  });

  it('resolves the primary visible row index separately', () => {
    expect(resolvePrimaryVisibleRowIndex([])).toBeNull();
    expect(resolvePrimaryVisibleRowIndex([{ index: 7 }, { index: 6 }])).toBe(6);
  });
});

describe('vertical rows', () => {
  it('uses one row per page for single and tafseer modes', () => {
    expect(getVerticalRowCount(604, 'single')).toBe(604);
    expect(getVerticalRowCount(604, 'tafseer')).toBe(604);
    expect(getVerticalRowPages(0, 'single', 604)).toEqual([1]);
    expect(getVerticalRowPages(603, 'single', 604)).toEqual([604]);
    expect(getVerticalRowPages(0, 'tafseer', 604)).toEqual([1]);
    expect(getVerticalRowPages(603, 'tafseer', 604)).toEqual([604]);
  });

  it('pairs spreads like horizontal double-page mode', () => {
    expect(getVerticalRowCount(604, 'double')).toBe(302);
    expect(getVerticalRowPages(0, 'double', 604)).toEqual([1, 2]);
    expect(getVerticalRowPages(1, 'double', 604)).toEqual([3, 4]);
    expect(getVerticalRowPages(301, 'double', 604)).toEqual([603, 604]);
    expect(getVerticalRowPages(-1, 'double', 604)).toEqual([]);
    expect(getVerticalRowPages(302, 'double', 604)).toEqual([]);
  });

  it('maps a Mushaf page to its vertical row index', () => {
    expect(getVerticalRowIndexForPage(1, 'single', 604)).toBe(0);
    expect(getVerticalRowIndexForPage(604, 'single', 604)).toBe(603);
    expect(getVerticalRowIndexForPage(2, 'double', 604)).toBe(0);
    expect(getVerticalRowIndexForPage(3, 'double', 604)).toBe(1);
    expect(getVerticalRowIndexForPage(604, 'double', 604)).toBe(301);
    expect(getVerticalRowIndexForPage(999, 'double', 604)).toBe(301);
    expect(getVerticalRowIndexForPage(0, 'single', 604)).toBe(0);
  });

  it('computes width-fit row heights from the page pane width', () => {
    const single = getVerticalRowMetrics(390, 800, 'single', 'width');
    expect(single).toEqual({
      rowHeight: 390 / 0.7,
      paneWidth: 390,
      paneCount: 1,
      fillHeight: false,
    });

    const spread = getVerticalRowMetrics(915, 412, 'double', 'width');
    const paneWidth = (915 - 1) / 2;
    expect(spread.paneCount).toBe(2);
    expect(spread.paneWidth).toBe(paneWidth);
    expect(spread.rowHeight).toBeCloseTo(paneWidth / 0.7, 5);
    expect(spread.fillHeight).toBe(false);
  });

  it('computes height-fit row heights from the viewport', () => {
    expect(getVerticalRowMetrics(390, 800, 'single', 'height')).toEqual({
      rowHeight: 800,
      paneWidth: 390,
      paneCount: 1,
      fillHeight: true,
    });
    expect(getVerticalRowMetrics(915, 412, 'single', 'height')).toEqual({
      rowHeight: 412,
      paneWidth: 915,
      paneCount: 1,
      fillHeight: false,
    });
    expect(getVerticalRowMetrics(915, 412, 'double', 'height')).toEqual({
      rowHeight: 412,
      paneWidth: (915 - 1) / 2,
      paneCount: 2,
      fillHeight: true,
    });
    expect(getVerticalRowMetrics(915, 412, 'tafseer', 'height')).toEqual({
      rowHeight: 412,
      paneWidth: (915 - 1) / 2,
      paneCount: 2,
      fillHeight: false,
    });
  });

  it('resolves the primary row from scroll offset and viewport centre', () => {
    expect(resolveVerticalRowForOffset(0, 800, 800, 604)).toBe(0);
    expect(resolveVerticalRowForOffset(399, 800, 800, 604)).toBe(0);
    expect(resolveVerticalRowForOffset(400, 800, 800, 604)).toBe(1);
    expect(resolveVerticalRowForOffset(300, 800, 589, 604)).toBe(1);
    expect(resolveVerticalRowForOffset(1101, 412, 1307, 604)).toBe(1);
    expect(resolveVerticalRowForOffset(999999, 800, 800, 604)).toBe(603);
    expect(resolveVerticalRowForOffset(0, 0, 800, 604)).toBeNull();
    expect(resolveVerticalRowForOffset(0, 800, 0, 604)).toBeNull();
    expect(resolveVerticalRowForOffset(0, 800, 800, 0)).toBeNull();
  });

  it('returns zero metrics before the list is measured', () => {
    expect(getVerticalRowMetrics(0, 0, 'single', 'width')).toEqual({
      rowHeight: 0,
      paneWidth: 0,
      paneCount: 1,
      fillHeight: false,
    });
  });
});
