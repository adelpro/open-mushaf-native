import { ARABIC_NOUNS, formatArabicCount } from '@/utils/arabicPlural';
import type { WidgetSnapshot } from '@/utils/widgetSnapshot';

import type {
  ContinueReadingWidgetProps,
  DailyWirdWidgetProps,
  LiveReadingProps,
  MushafProgressWidgetProps,
  ReadingPositionWidgetProps,
  WidgetArtwork,
  WirdStatsWidgetProps,
} from './types';

const HISTORY_WINDOW_DAYS = 30;
const NINETY_DAY_WINDOW = 90;

function shortRiwayaLabel(fullLabel: string): string {
  const head = fullLabel.split(' عن ')[0].trim();
  return head || fullLabel;
}

function buildPageCountLabel(snapshot: WidgetSnapshot): string {
  return `${formatArabicCount(snapshot.page, ARABIC_NOUNS.page)} من ${formatArabicCount(snapshot.totalPages, ARABIC_NOUNS.page)}`;
}

export function toReadingPositionProps(
  snapshot: WidgetSnapshot,
  artwork: WidgetArtwork,
  pageRingLightUri: string,
  pageRingDarkUri: string,
): ReadingPositionWidgetProps {
  return {
    page: snapshot.page,
    surahName: snapshot.surahName,
    surahNumber: snapshot.surahNumber,
    hizb: snapshot.hizb,
    juz: snapshot.juz,
    riwayaLabel: snapshot.riwayaLabel,
    riwayaPillLabel: `رواية ${shortRiwayaLabel(snapshot.riwayaLabel)}`,
    hizbLabel: `الحزب ${snapshot.hizb}`,
    juzLabel: `الجزء ${snapshot.juz}`,
    pageCountLabel: buildPageCountLabel(snapshot),
    pageRingLightUri,
    pageRingDarkUri,
    deepLink: snapshot.deepLink,
    palette: snapshot.palette,
    artwork,
  };
}

export function toDailyWirdProps(
  snapshot: WidgetSnapshot,
  artwork: WidgetArtwork,
  ringLightUri: string,
  ringDarkUri: string,
): DailyWirdWidgetProps {
  return {
    dailyGoal: snapshot.dailyGoal,
    dailyCompleted: snapshot.dailyCompleted,
    dailyProgress: snapshot.dailyProgress,
    weekDays: snapshot.weekReadDays,
    weekCompletedDays: snapshot.weekCompletedDays,
    todayLabel: `أنجزت: ${formatArabicCount(snapshot.dailyCompleted, ARABIC_NOUNS.hizb)}`,
    goalLabel: `الهدف: ${formatArabicCount(snapshot.dailyGoal, ARABIC_NOUNS.hizb)}`,
    weekLabel: `${formatArabicCount(snapshot.weekCompletedDays, ARABIC_NOUNS.day)} هذا الأسبوع`,
    ringLightUri,
    ringDarkUri,
    deepLink: 'myapp:///tracker',
    palette: snapshot.palette,
    artwork,
  };
}

export function toContinueReadingProps(
  snapshot: WidgetSnapshot,
  artwork: WidgetArtwork,
  pageBadgeLightUri: string,
  pageBadgeDarkUri: string,
): ContinueReadingWidgetProps {
  return {
    page: snapshot.page,
    surahName: snapshot.surahName,
    surahNumber: snapshot.surahNumber,
    pageBadgeLightUri,
    pageBadgeDarkUri,
    deepLink: snapshot.deepLink,
    palette: snapshot.palette,
    artwork,
  };
}

export function toWirdStatsProps(
  snapshot: WidgetSnapshot,
  artwork: WidgetArtwork,
): WirdStatsWidgetProps {
  const monthTitle = `آخر ${formatArabicCount(HISTORY_WINDOW_DAYS, ARABIC_NOUNS.day)}`;
  const ninetyTitle = `آخر ${formatArabicCount(NINETY_DAY_WINDOW, ARABIC_NOUNS.day)}`;
  return {
    monthProgress: snapshot.monthProgress,
    ninetyDayProgress: snapshot.ninetyDayProgress,
    monthLabel: monthTitle,
    ninetyLabel: ninetyTitle,
    monthDaysLabel: formatArabicCount(snapshot.monthReadDays, ARABIC_NOUNS.day),
    ninetyDaysLabel: formatArabicCount(
      snapshot.ninetyDayReadDays,
      ARABIC_NOUNS.day,
    ),
    periodPillLabel: `آخر ${formatArabicCount(HISTORY_WINDOW_DAYS, ARABIC_NOUNS.day)} و${formatArabicCount(NINETY_DAY_WINDOW, ARABIC_NOUNS.day)}`,
    deepLink: 'myapp:///tracker',
    palette: snapshot.palette,
    artwork,
  };
}

export function toMushafProgressProps(
  snapshot: WidgetSnapshot,
  artwork: WidgetArtwork,
  ringLightUri: string,
  ringDarkUri: string,
): MushafProgressWidgetProps {
  return {
    page: snapshot.page,
    totalPages: snapshot.totalPages,
    pageProgress: snapshot.pageProgress,
    pageCountLabel: buildPageCountLabel(snapshot),
    pagesReadLabel: `أنجزت ${formatArabicCount(snapshot.page, ARABIC_NOUNS.page)}`,
    hizb: snapshot.hizb,
    juz: snapshot.juz,
    hizbLabel: `الحزب ${snapshot.hizb} من 60`,
    juzLabel: `الجزء ${snapshot.juz} من 30`,
    juzProgress: snapshot.juzProgress,
    hizbProgress: snapshot.hizbProgress,
    riwayaPillLabel: `رواية ${shortRiwayaLabel(snapshot.riwayaLabel)}`,
    ringLightUri,
    ringDarkUri,
    deepLink: snapshot.deepLink,
    palette: snapshot.palette,
    artwork,
  };
}

const RTL_LOCALE_RE = /^(ar|fa|he|iw|ur|ps|sd|ug|yi|ckb)(?:$|[-_])/i;

export function detectSystemRtl(locale?: string): boolean {
  if (typeof locale === 'string' && locale.trim().length > 0) {
    return RTL_LOCALE_RE.test(locale.trim());
  }
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().locale;
    if (resolved) return RTL_LOCALE_RE.test(resolved);
  } catch {
    // Fall back to LTR if Intl is unavailable in the current runtime.
  }
  return false;
}

export function toLiveReadingProps(
  snapshot: WidgetSnapshot,
  artwork: WidgetArtwork,
  wirdRingLightUri: string,
  wirdRingDarkUri: string,
  isSystemRtl = detectSystemRtl(),
): LiveReadingProps {
  return {
    page: snapshot.page,
    surahName: snapshot.surahName,
    hizb: snapshot.hizb,
    juz: snapshot.juz,
    dailyGoal: snapshot.dailyGoal,
    dailyCompleted: snapshot.dailyCompleted,
    dailyProgress: snapshot.dailyProgress,
    riwayaLabel: snapshot.riwayaLabel,
    wirdRingLightUri,
    wirdRingDarkUri,
    isSystemRtl,
    deepLink: snapshot.deepLink,
    palette: snapshot.palette,
    artwork,
  };
}
