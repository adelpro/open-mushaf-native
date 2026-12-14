import type { DailyTrackerProgress } from '@/jotai/atoms';
import { Hizb, Thumn } from '@/types';

/**
 * Calculates the number of hizb markers passed between two pages.
 *
 * @param previousPage - The page number of the previous page
 * @param currentPage - The page number of the current page
 * @param hizbs - Array of Hizb metadata to check against
 * @returns The number of hizbs between the two pages
 */
export const calculateHizbsBetweenPages = (
  previousPage: number,
  currentPage: number,
  hizbs: Hizb[],
): number => {
  const min = Math.min(previousPage, currentPage);
  const max = Math.max(previousPage, currentPage);

  return hizbs.filter((h) => h.startingPage > min && h.startingPage <= max)
    .length;
};

/**
 * Calculates the total number of thumns (1/8 of a hizb) read between two specific pages.
 *
 * @param startPage - The page where the user started reading (inclusive).
 * @param endPage - The page the user reached.
 * @param thumnData - The array of thumn metadata records to calculate the difference against.
 *
 * @returns The total thumns difference between the start and end pages. Returns 0 if startPage >= endPage.
 */
export function calculateThumnsBetweenPages(
  startPage: number,
  endPage: number,
  thumnData: Thumn[],
): number {
  // Ensure we have valid data
  if (!thumnData || thumnData.length === 0) return 0;

  // Handle case where pages are the same or in reverse order
  if (startPage >= endPage) return 0;

  // Find the thumn positions for start and end pages
  let startThumnIndex = -1;
  let endThumnIndex = -1;

  // Find the last thumn that starts on or before the start page
  for (let i = 0; i < thumnData.length; i++) {
    if (thumnData[i].startingPage > startPage) {
      startThumnIndex = i - 1;
      break;
    }
  }
  // If we didn't find a thumn before the start page, use the first thumn
  if (startThumnIndex === -1) startThumnIndex = 0;

  // Find the thumn that contains the end page
  for (let i = 0; i < thumnData.length; i++) {
    if (thumnData[i].startingPage > endPage) {
      endThumnIndex = i - 1;
      break;
    }
  }
  // If we didn't find a thumn after the end page, use the last thumn
  if (endThumnIndex === -1) endThumnIndex = thumnData.length - 1;

  // Calculate the number of thumns between the two pages
  const thumnCount = endThumnIndex - startThumnIndex;

  // Ensure we don't return negative values
  return Math.max(0, thumnCount);
}

export interface ReadingStepDelta {
  pagesDelta: number;
  hizbsDelta: number;
}

/**
 * Computes incremental reading progress for a page transition.
 * Ignores temporary navigation, backward turns, and large non-sequential page jumps
 * (e.g. search/surah/page picker jumps) so earned daily progress is never lost or inflated.
 */
export function computeReadingStepDelta(
  previousPage: number,
  nextPage: number,
  thumnData: Thumn[],
  isTemporaryNavigation: boolean,
  maxStepPages = 2,
): ReadingStepDelta {
  if (isTemporaryNavigation) return { pagesDelta: 0, hizbsDelta: 0 };
  if (
    !Number.isFinite(previousPage) ||
    !Number.isFinite(nextPage) ||
    nextPage <= previousPage
  ) {
    return { pagesDelta: 0, hizbsDelta: 0 };
  }

  const pagesDelta = nextPage - previousPage;
  if (pagesDelta > maxStepPages) {
    return { pagesDelta: 0, hizbsDelta: 0 };
  }

  const thumnsDelta = calculateThumnsBetweenPages(
    previousPage,
    nextPage,
    thumnData,
  );
  return {
    pagesDelta,
    hizbsDelta: thumnsDelta / 8,
  };
}

/**
 * Adds a reading step delta onto today's accumulated progress, resetting
 * the base to zero when rolling over to a new calendar date.
 */
export function accumulateDailyProgress(
  current: DailyTrackerProgress,
  delta: ReadingStepDelta,
  today: string,
): DailyTrackerProgress {
  const sameDay = current.date === today;
  const baseValue = sameDay ? current.value : 0;
  const basePages = sameDay ? (current.pagesRead ?? 0) : 0;

  return {
    value: Math.round((baseValue + delta.hizbsDelta) * 8) / 8,
    pagesRead: basePages + delta.pagesDelta,
    date: today,
  };
}

export function getHizbNotificationInterval(setting: number): number | null {
  if (setting === 1) return 1;
  if (setting === 2) return 2;
  return null;
}

export function formatHizbMilestoneMessage(
  multiple: number,
  setting: 1 | 2,
): string {
  if (setting === 2) {
    if (multiple === 1) return 'تم إتمام جزء واحد من وردك اليومي';
    if (multiple === 2) return 'تم إتمام جزأين من وردك اليومي';
    if (multiple >= 3 && multiple <= 10) {
      return `تم إتمام ${multiple} أجزاء من وردك اليومي`;
    }
    return `تم إتمام ${multiple} جزءاً من وردك اليومي`;
  }

  if (multiple === 1) return 'تم إتمام حزب واحد من وردك اليومي';
  if (multiple === 2) return 'تم إتمام حزبين من وردك اليومي';
  if (multiple >= 3 && multiple <= 10) {
    return `تم إتمام ${multiple} أحزاب من وردك اليومي`;
  }
  return `تم إتمام ${multiple} حزباً من وردك اليومي`;
}

export interface HizbNotificationCheck {
  shouldNotify: boolean;
  nextMultiple: number;
  message: string | null;
}

export function checkRepeatingHizbNotification(
  progressHizbs: number,
  setting: number,
  lastNotifiedMultiple: number,
): HizbNotificationCheck {
  const interval = getHizbNotificationInterval(setting);
  if (interval === null || progressHizbs <= 0) {
    return {
      shouldNotify: false,
      nextMultiple: lastNotifiedMultiple,
      message: null,
    };
  }

  const currentMultiple = Math.floor((progressHizbs + 1e-9) / interval);
  if (currentMultiple > lastNotifiedMultiple) {
    return {
      shouldNotify: true,
      nextMultiple: currentMultiple,
      message: formatHizbMilestoneMessage(
        currentMultiple,
        setting === 2 ? 2 : 1,
      ),
    };
  }

  return {
    shouldNotify: false,
    nextMultiple: lastNotifiedMultiple,
    message: null,
  };
}
