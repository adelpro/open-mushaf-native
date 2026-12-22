import { describe, expect, it } from 'vitest';

import { buildWidgetSnapshot } from '@/utils/widgetSnapshot';
import {
  detectSystemRtl,
  toContinueReadingProps,
  toDailyWirdProps,
  toLiveReadingProps,
  toMushafProgressProps,
  toReadingPositionProps,
  toWirdStatsProps,
} from '@/widgets/props';
import type { WidgetArtwork } from '@/widgets/types';

const TODAY = 'Mon Dec 14 2026';

const ARTWORK: WidgetArtwork = {
  bookBookmarkUri: '',
  dropUri: '',
  arrowLeftUri: '',
  chartLineUpUri: '',
  bookOpenUri: '',
  appIconLightUri: '',
  appIconDarkUri: '',
  surahGlyphLightUri: '',
  surahGlyphDarkUri: '',
};

describe('widget props Arabic labels', () => {
  it('formats daily wird counts with proper Arabic plurals', () => {
    const one = buildWidgetSnapshot({
      page: 53,
      dailyGoal: 2,
      dailyTracker: { value: 1, date: TODAY },
      today: TODAY,
    });
    const props = toDailyWirdProps(one, ARTWORK, 'light-ring', 'dark-ring');
    expect(props.todayLabel).toBe('أنجزت: حزب واحد');
    expect(props.goalLabel).toBe('الهدف: حزبان');
    expect(props.weekLabel).toBe('يوم واحد هذا الأسبوع');
    expect(props.weekDays).toHaveLength(7);
    expect(props.weekDays[6]).toBe(true);

    const fraction = buildWidgetSnapshot({
      page: 53,
      dailyGoal: 1,
      dailyTracker: { value: 0.5, date: TODAY },
      today: TODAY,
    });
    const fractionProps = toDailyWirdProps(fraction, ARTWORK, '', '');
    expect(fractionProps.todayLabel).toBe('أنجزت: 0.5 حزب');
    expect(fractionProps.dailyProgress).toBe(50);
  });

  it('formats reading position labels and short riwaya pill', () => {
    const snapshot = buildWidgetSnapshot({
      page: 53,
      riwaya: 'hafs',
      today: TODAY,
    });
    const props = toReadingPositionProps(snapshot, ARTWORK, 'l', 'd');
    expect(props.pageCountLabel).toBe('53 صفحة من 604 صفحات');
    expect(props.hizbLabel).toBe('الحزب 6');
    expect(props.juzLabel).toBe('الجزء 3');
    expect(props.riwayaPillLabel).toBe('رواية حفص');
    expect(props.pageRingLightUri).toBe('l');
    expect(props.pageRingDarkUri).toBe('d');

    const warsh = buildWidgetSnapshot({
      page: 1,
      riwaya: 'warsh-madani',
      today: TODAY,
    });
    expect(toReadingPositionProps(warsh, ARTWORK, '', '').riwayaPillLabel).toBe(
      'رواية ورش',
    );

    const qalun = buildWidgetSnapshot({
      page: 1,
      riwaya: 'qalun',
      today: TODAY,
    });
    expect(toReadingPositionProps(qalun, ARTWORK, '', '').riwayaPillLabel).toBe(
      'رواية قالون',
    );

    const bazzi = buildWidgetSnapshot({
      page: 1,
      riwaya: 'bazzi',
      today: TODAY,
    });
    expect(toReadingPositionProps(bazzi, ARTWORK, '', '').riwayaPillLabel).toBe(
      'رواية البزي',
    );
  });

  it('formats stats labels with 30/90-day counts and days read', () => {
    const snapshot = buildWidgetSnapshot({
      page: 1,
      dailyGoal: 1,
      dailyTracker: { value: 1, date: TODAY },
      history: [
        { date: 'Sun Dec 13 2026', hizbsCompleted: 1, pagesRead: 3 },
        { date: 'Sat Dec 12 2026', hizbsCompleted: 1, pagesRead: 2 },
        { date: 'Sun Nov 01 2026', hizbsCompleted: 2, pagesRead: 4 },
      ],
      today: TODAY,
    });
    const props = toWirdStatsProps(snapshot, ARTWORK);
    expect(props.monthLabel).toBe('آخر 30 يومًا');
    expect(props.ninetyLabel).toBe('آخر 90 يومًا');
    expect(props.monthDaysLabel).toBe('3 أيام');
    expect(props.ninetyDaysLabel).toBe('4 أيام');
    expect(props.periodPillLabel).toBe('آخر 30 يومًا و90 يومًا');
  });

  it('formats mushaf progress labels and page count plurals', () => {
    const snapshot = buildWidgetSnapshot({
      page: 53,
      riwaya: 'hafs',
      today: TODAY,
    });
    const props = toMushafProgressProps(snapshot, ARTWORK, 'l', 'd');
    expect(props.pageCountLabel).toBe('53 صفحة من 604 صفحات');
    expect(props.pagesReadLabel).toBe('أنجزت 53 صفحة');
    expect(props.juzLabel).toBe('الجزء 3 من 30');
    expect(props.hizbLabel).toBe('الحزب 6 من 60');
    expect(props.riwayaPillLabel).toBe('رواية حفص');
    expect(props.pageProgress).toBe(8.8);
  });

  it('passes wird ring URIs and RTL flag to the live reading notification props', () => {
    const snapshot = buildWidgetSnapshot({
      page: 53,
      dailyGoal: 2,
      dailyTracker: { value: 1, date: TODAY },
      today: TODAY,
    });
    const props = toLiveReadingProps(
      snapshot,
      ARTWORK,
      'light-ring',
      'dark-ring',
      true,
    );
    expect(props.page).toBe(53);
    expect(props.surahName).toBe('سورة آل عمران');
    expect(props.hizb).toBe(6);
    expect(props.dailyCompleted).toBe(1);
    expect(props.dailyGoal).toBe(2);
    expect(props.dailyProgress).toBe(50);
    expect(props.wirdRingLightUri).toBe('light-ring');
    expect(props.wirdRingDarkUri).toBe('dark-ring');
    expect(props.isSystemRtl).toBe(true);

    expect(detectSystemRtl('ar-DZ')).toBe(true);
    expect(detectSystemRtl('ar')).toBe(true);
    expect(detectSystemRtl('fa-IR')).toBe(true);
    expect(detectSystemRtl('en-US')).toBe(false);
    expect(detectSystemRtl('fr-FR')).toBe(false);
  });

  it('passes page badge ring URIs to the continue-reading small widget', () => {
    const snapshot = buildWidgetSnapshot({ page: 53, today: TODAY });
    const props = toContinueReadingProps(snapshot, ARTWORK, 'light', 'dark');
    expect(props.page).toBe(53);
    expect(props.surahName).toBe('سورة آل عمران');
    expect(props.pageBadgeLightUri).toBe('light');
    expect(props.pageBadgeDarkUri).toBe('dark');
  });
});
