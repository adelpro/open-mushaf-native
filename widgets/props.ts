import type { WidgetSnapshot } from '@/utils/widgetSnapshot';

import type {
  ContinueReadingWidgetProps,
  DailyWirdWidgetProps,
  LiveReadingProps,
  ReadingPositionWidgetProps,
  WidgetArtwork,
} from './types';

export function toReadingPositionProps(
  snapshot: WidgetSnapshot,
  artwork: WidgetArtwork,
): ReadingPositionWidgetProps {
  return {
    page: snapshot.page,
    surahName: snapshot.surahName,
    surahNumber: snapshot.surahNumber,
    hizb: snapshot.hizb,
    juz: snapshot.juz,
    riwayaLabel: snapshot.riwayaLabel,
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
    monthProgress: snapshot.monthProgress,
    ninetyDayProgress: snapshot.ninetyDayProgress,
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
): ContinueReadingWidgetProps {
  return {
    page: snapshot.page,
    surahName: snapshot.surahName,
    surahNumber: snapshot.surahNumber,
    deepLink: snapshot.deepLink,
    palette: snapshot.palette,
    artwork,
  };
}

export function toLiveReadingProps(
  snapshot: WidgetSnapshot,
  artwork: WidgetArtwork,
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
    deepLink: snapshot.deepLink,
    palette: snapshot.palette,
    artwork,
  };
}
