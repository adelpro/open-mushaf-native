import { describe, expect, it } from 'vitest';

import type { DailyTrackerProgress } from '@/jotai/atoms';
import type { Thumn } from '@/types';
import {
  accumulateDailyProgress,
  checkRepeatingHizbNotification,
  computeReadingStepDelta,
  formatHizbMilestoneMessage,
  getHizbNotificationInterval,
} from '@/utils/hizbProgress';

const SAMPLE_THUMNS: Thumn[] = [
  {
    hizb_number: 1,
    thumn: 1,
    sura_number: 1,
    starting_aya: 1,
    startingPage: 1,
  },
  {
    hizb_number: 1,
    thumn: 2,
    sura_number: 2,
    starting_aya: 1,
    startingPage: 3,
  },
  {
    hizb_number: 1,
    thumn: 3,
    sura_number: 2,
    starting_aya: 1,
    startingPage: 5,
  },
  {
    hizb_number: 1,
    thumn: 4,
    sura_number: 2,
    starting_aya: 1,
    startingPage: 7,
  },
  {
    hizb_number: 1,
    thumn: 5,
    sura_number: 2,
    starting_aya: 1,
    startingPage: 9,
  },
  {
    hizb_number: 1,
    thumn: 6,
    sura_number: 2,
    starting_aya: 1,
    startingPage: 11,
  },
  {
    hizb_number: 1,
    thumn: 7,
    sura_number: 2,
    starting_aya: 1,
    startingPage: 13,
  },
  {
    hizb_number: 1,
    thumn: 8,
    sura_number: 2,
    starting_aya: 1,
    startingPage: 15,
  },
  {
    hizb_number: 2,
    thumn: 9,
    sura_number: 2,
    starting_aya: 1,
    startingPage: 17,
  },
  {
    hizb_number: 2,
    thumn: 10,
    sura_number: 2,
    starting_aya: 1,
    startingPage: 19,
  },
  {
    hizb_number: 2,
    thumn: 11,
    sura_number: 2,
    starting_aya: 1,
    startingPage: 21,
  },
];

describe('cumulative daily reading progress (#176)', () => {
  it('accumulates forward sequential steps and ignores page jumps and reverse steps', () => {
    const today = 'Mon Jun 15 2026';
    let progress: DailyTrackerProgress = {
      value: 0,
      pagesRead: 0,
      date: today,
    };

    // Read sequentially from page 1 -> 2 -> 3 -> 4 -> 5
    for (let page = 1; page < 5; page++) {
      const delta = computeReadingStepDelta(
        page,
        page + 1,
        SAMPLE_THUMNS,
        false,
      );
      progress = accumulateDailyProgress(progress, delta, today);
    }
    expect(progress.pagesRead).toBe(4);
    expect(progress.value).toBe(0.25);

    // Backward turn (page 5 -> 4) yields zero delta and preserves progress
    const backward = computeReadingStepDelta(5, 4, SAMPLE_THUMNS, false);
    expect(backward).toEqual({ pagesDelta: 0, hizbsDelta: 0 });
    progress = accumulateDailyProgress(progress, backward, today);
    expect(progress.pagesRead).toBe(4);
    expect(progress.value).toBe(0.25);

    // Large non-neighbour jump (page 4 -> 200) yields zero delta
    const bigJump = computeReadingStepDelta(4, 200, SAMPLE_THUMNS, false);
    expect(bigJump).toEqual({ pagesDelta: 0, hizbsDelta: 0 });

    // Temporary navigation (search/jump) yields zero delta
    const tempNav = computeReadingStepDelta(10, 11, SAMPLE_THUMNS, true);
    expect(tempNav).toEqual({ pagesDelta: 0, hizbsDelta: 0 });

    // Resume reading sequentially from page 10 -> 11 -> 12 -> 13
    for (let page = 10; page < 13; page++) {
      const delta = computeReadingStepDelta(
        page,
        page + 1,
        SAMPLE_THUMNS,
        false,
      );
      progress = accumulateDailyProgress(progress, delta, today);
    }
    expect(progress.pagesRead).toBe(7);
    expect(progress.value).toBe(0.5);
  });

  it('supports two-page spread steps up to maxStepPages=2 and resets on new date', () => {
    const today = 'Mon Jun 15 2026';
    const tomorrow = 'Tue Jun 16 2026';

    const spreadStep = computeReadingStepDelta(1, 3, SAMPLE_THUMNS, false, 2);
    expect(spreadStep).toEqual({ pagesDelta: 2, hizbsDelta: 0.125 });

    const accumulated = accumulateDailyProgress(
      { value: 1.5, pagesRead: 12, date: today },
      spreadStep,
      tomorrow,
    );
    expect(accumulated).toEqual({
      value: 0.125,
      pagesRead: 2,
      date: tomorrow,
    });
  });
});

describe('repeating hizb/juz notifications (#175)', () => {
  it('maps setting values to intervals', () => {
    expect(getHizbNotificationInterval(0)).toBeNull();
    expect(getHizbNotificationInterval(1)).toBe(1);
    expect(getHizbNotificationInterval(2)).toBe(2);
  });

  it('fires at every interval multiple without duplicate firing', () => {
    // Disabled
    expect(checkRepeatingHizbNotification(3, 0, 0).shouldNotify).toBe(false);

    // Every 1 hizb
    expect(checkRepeatingHizbNotification(0.875, 1, 0).shouldNotify).toBe(
      false,
    );
    const firstHizb = checkRepeatingHizbNotification(1, 1, 0);
    expect(firstHizb.shouldNotify).toBe(true);
    expect(firstHizb.nextMultiple).toBe(1);
    expect(firstHizb.message).toBe(formatHizbMilestoneMessage(1, 1));

    // Same multiple must not fire twice
    expect(checkRepeatingHizbNotification(1.5, 1, 1).shouldNotify).toBe(false);

    // Second hizb fires
    const secondHizb = checkRepeatingHizbNotification(2, 1, 1);
    expect(secondHizb.shouldNotify).toBe(true);
    expect(secondHizb.nextMultiple).toBe(2);
    expect(secondHizb.message).toBe(formatHizbMilestoneMessage(2, 1));

    // Every 2 hizbs (juz)
    expect(checkRepeatingHizbNotification(1.875, 2, 0).shouldNotify).toBe(
      false,
    );
    const firstJuz = checkRepeatingHizbNotification(2, 2, 0);
    expect(firstJuz.shouldNotify).toBe(true);
    expect(firstJuz.nextMultiple).toBe(1);
    expect(firstJuz.message).toBe(formatHizbMilestoneMessage(1, 2));

    const secondJuz = checkRepeatingHizbNotification(4, 2, 1);
    expect(secondJuz.shouldNotify).toBe(true);
    expect(secondJuz.nextMultiple).toBe(2);
    expect(secondJuz.message).toBe(formatHizbMilestoneMessage(2, 2));
  });
});
