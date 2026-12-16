import { describe, expect, it } from 'vitest';

import {
  buildSpreadSlots,
  getSpreadPages,
  isTwoPageSpread,
  stepSpreadPage,
  TWO_PAGE_MIN_WIDTH,
} from '../spreadLayout';

describe('spreadLayout', () => {
  it('enables two-page spread only when width >= TWO_PAGE_MIN_WIDTH and landscape', () => {
    expect(TWO_PAGE_MIN_WIDTH).toBe(768);
    expect(isTwoPageSpread(390, 844)).toBe(false); // portrait phone
    expect(isTwoPageSpread(844, 390)).toBe(true); // wide landscape phone/foldable
    expect(isTwoPageSpread(768, 1024)).toBe(false); // portrait tablet
    expect(isTwoPageSpread(1024, 768)).toBe(true); // landscape tablet
    expect(isTwoPageSpread(2208, 1840)).toBe(true); // unfolded foldable
    expect(isTwoPageSpread(700, 500)).toBe(false); // narrow landscape
    expect(isTwoPageSpread(390, 844)).toBe(false); // folded phone portrait
    expect(isTwoPageSpread(700, 840)).toBe(false); // inner fold portrait window
    expect(isTwoPageSpread(840, 700)).toBe(true); // inner fold landscape window
    expect(isTwoPageSpread(1280, 800)).toBe(true); // expanded tablet landscape
  });

  it('pairs odd right page and even left page in RTL spreads', () => {
    expect(getSpreadPages(1, 604)).toEqual([1, 2]);
    expect(getSpreadPages(2, 604)).toEqual([1, 2]);
    expect(getSpreadPages(3, 604)).toEqual([3, 4]);
    expect(getSpreadPages(604, 604)).toEqual([603, 604]);
    expect(getSpreadPages(605, 605)).toEqual([605]);
    expect(getSpreadPages(0, 604)).toEqual([1, 2]);
    expect(getSpreadPages(1, 1)).toEqual([1]);
  });

  it('steps pages by 1 in single mode and 2 in spread mode within bounds', () => {
    expect(stepSpreadPage(1, 1, false, 604)).toBe(2);
    expect(stepSpreadPage(1, 1, true, 604)).toBe(3);
    expect(stepSpreadPage(1, -1, true, 604)).toBe(1);
    expect(stepSpreadPage(603, 1, true, 604)).toBe(604);
    expect(stepSpreadPage(604, -1, true, 604)).toBe(602);
  });

  it('preserves the current page and pairs neighbours cleanly across single <-> spread transitions', () => {
    const singleFromSpread = buildSpreadSlots(2, false, 604);
    expect(singleFromSpread.map((slot) => slot.pages)).toEqual([[1], [2], [3]]);
    expect(singleFromSpread.find((slot) => slot.isActive)?.pages).toEqual([2]);

    const spreadFromSingle = buildSpreadSlots(2, true, 604);
    expect(spreadFromSingle.map((slot) => slot.pages)).toEqual([
      [1, 2],
      [3, 4],
    ]);
    expect(spreadFromSingle.find((slot) => slot.isActive)?.pages).toEqual([
      1, 2,
    ]);

    const firstPageSpread = buildSpreadSlots(1, true, 604);
    expect(firstPageSpread.find((slot) => slot.isActive)?.pages).toEqual([
      1, 2,
    ]);
    expect(firstPageSpread.map((slot) => slot.pages)).toContainEqual([3, 4]);

    const lastPageSpread = buildSpreadSlots(604, true, 604);
    expect(lastPageSpread.find((slot) => slot.isActive)?.pages).toEqual([
      603, 604,
    ]);
    expect(lastPageSpread.map((slot) => slot.pages)).toContainEqual([601, 602]);
  });
});
