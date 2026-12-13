import { describe, expect, it } from 'vitest';

import {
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
});
