import type { WidgetPalette } from '@/utils/widgetSnapshot';

export type WidgetArtwork = {
  bookBookmarkUri: string;
  dropUri: string;
  arrowLeftUri: string;
  appIconLightUri: string;
  appIconDarkUri: string;
  surahGlyphLightUri: string;
  surahGlyphDarkUri: string;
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
};

export type DailyWirdWidgetProps = WidgetBaseProps & {
  dailyGoal: number;
  dailyCompleted: number;
  dailyProgress: number;
  monthProgress: number;
  ninetyDayProgress: number;
  ringLightUri: string;
  ringDarkUri: string;
};

export type ContinueReadingWidgetProps = WidgetBaseProps & {
  page: number;
  surahName: string;
  surahNumber: number;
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
};
