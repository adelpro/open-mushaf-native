import type { WidgetPalette } from '@/utils/widgetSnapshot';

export type WidgetArtwork = {
  bookBookmarkUri: string;
  dropUri: string;
  arrowLeftUri: string;
  chartLineUpUri: string;
  bookOpenUri: string;
  appIconLightUri: string;
  appIconDarkUri: string;
  surahGlyphLightUri: string;
  surahGlyphDarkUri: string;
};

export type WidgetRingArtwork = {
  dailyRingLightUri: string;
  dailyRingDarkUri: string;
  pageBadgeLightUri: string;
  pageBadgeDarkUri: string;
  readingRingLightUri: string;
  readingRingDarkUri: string;
  mushafRingLightUri: string;
  mushafRingDarkUri: string;
  notificationRingLightUri: string;
  notificationRingDarkUri: string;
};

type WidgetBaseProps = {
  deepLink: string;
  palette: WidgetPalette;
  artwork: WidgetArtwork;
};

export type ReadingPositionWidgetProps = WidgetBaseProps & {
  page: number;
  surahName: string;
  surahNumber: number;
  hizb: number;
  juz: number;
  riwayaLabel: string;
  riwayaPillLabel: string;
  hizbLabel: string;
  juzLabel: string;
  pageCountLabel: string;
  pageRingLightUri: string;
  pageRingDarkUri: string;
};

export type DailyWirdWidgetProps = WidgetBaseProps & {
  dailyGoal: number;
  dailyCompleted: number;
  dailyProgress: number;
  weekDays: boolean[];
  weekCompletedDays: number;
  todayLabel: string;
  goalLabel: string;
  weekLabel: string;
  ringLightUri: string;
  ringDarkUri: string;
};

export type ContinueReadingWidgetProps = WidgetBaseProps & {
  page: number;
  surahName: string;
  surahNumber: number;
  pageBadgeLightUri: string;
  pageBadgeDarkUri: string;
};

export type WirdStatsWidgetProps = WidgetBaseProps & {
  monthProgress: number;
  ninetyDayProgress: number;
  monthLabel: string;
  ninetyLabel: string;
  monthDaysLabel: string;
  ninetyDaysLabel: string;
  periodPillLabel: string;
};

export type MushafProgressWidgetProps = WidgetBaseProps & {
  page: number;
  totalPages: number;
  pageProgress: number;
  pageCountLabel: string;
  pagesReadLabel: string;
  hizb: number;
  juz: number;
  hizbLabel: string;
  juzLabel: string;
  juzProgress: number;
  hizbProgress: number;
  riwayaPillLabel: string;
  ringLightUri: string;
  ringDarkUri: string;
};

export type LiveReadingProps = WidgetBaseProps & {
  page: number;
  surahName: string;
  hizb: number;
  juz: number;
  dailyGoal: number;
  dailyCompleted: number;
  dailyProgress: number;
  riwayaLabel: string;
  wirdRingLightUri: string;
  wirdRingDarkUri: string;
  isSystemRtl: boolean;
};
