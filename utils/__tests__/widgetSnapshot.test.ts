import { describe, expect, it } from 'vitest';

import { buildWidgetSnapshot } from '@/utils/widgetSnapshot';

const TODAY = 'Mon Dec 14 2026';

describe('buildWidgetSnapshot', () => {
  it('builds reading position, wird progress and paper palette for Hafs', () => {
    const snapshot = buildWidgetSnapshot({
      page: 50,
      riwaya: 'hafs',
      dailyGoal: 2,
      dailyTracker: { value: 3, date: TODAY },
      paper: 'paper',
      today: TODAY,
    });

    expect(snapshot.page).toBe(50);
    expect(snapshot.totalPages).toBe(604);
    expect(snapshot.surahNumber).toBe(3);
    expect(snapshot.surahName).toContain('عمران');
    expect(snapshot.surahName.startsWith('سورة ')).toBe(true);
    expect(snapshot.hizb).toBe(5);
    expect(snapshot.juz).toBe(3);
    expect(snapshot.riwayaLabel).toBe('حفص عن عاصم');
    expect(snapshot.dailyGoal).toBe(2);
    expect(snapshot.dailyCompleted).toBe(2);
    expect(snapshot.dailyProgress).toBe(100);
    expect(snapshot.monthProgress).toBe(3);
    expect(snapshot.ninetyDayProgress).toBe(1);
    expect(snapshot.weekReadDays).toEqual([
      false,
      false,
      false,
      false,
      false,
      false,
      true,
    ]);
    expect(snapshot.weekCompletedDays).toBe(1);
    expect(snapshot.monthReadDays).toBe(1);
    expect(snapshot.ninetyDayReadDays).toBe(1);
    expect(snapshot.pageProgress).toBe(8.3);
    expect(snapshot.juzProgress).toBe(10);
    expect(snapshot.hizbProgress).toBe(8);
    expect(snapshot.deepLink).toBe('myapp:///');
    expect(snapshot.surahName).toBe('سورة آل عمران');
    expect(snapshot.palette.light.background).toBe('#fffdf9');
    expect(snapshot.palette.dark.background).toBe('#201c18');
    expect(snapshot.palette.light.accent).toBe('#1E5243');
    expect(snapshot.palette.dark.accent).toBe('#62A49B');
    expect(snapshot.palette.light.panel).toBe('#1E5243');
    expect(snapshot.palette.light.onPanel).toBe('#FFFFFF');
    expect(snapshot.palette.light.soft).toBeTruthy();
    expect(snapshot.palette.dark.brass).toBe('#C3BA97');
  });

  it('resets stale daily tracker progress and sanitizes invalid wird values', () => {
    const snapshot = buildWidgetSnapshot({
      page: 1,
      riwaya: 'hafs',
      dailyGoal: 0,
      dailyTracker: { value: 5, date: 'Sun Dec 13 2026' },
      paper: 'paper',
      today: TODAY,
    });

    expect(snapshot.surahName).toBe('سورة الفاتحة');
    expect(snapshot.dailyGoal).toBe(1);
    expect(snapshot.dailyCompleted).toBe(0);
    expect(snapshot.dailyProgress).toBe(0);
    expect(snapshot.weekReadDays.every((read) => read === false)).toBe(true);
  });

  it('keeps fractional hizb progress instead of truncating it', () => {
    const snapshot = buildWidgetSnapshot({
      page: 53,
      riwaya: 'hafs',
      dailyGoal: 2,
      dailyTracker: { value: 0.5, date: TODAY },
      paper: 'paper',
      today: TODAY,
    });

    expect(snapshot.dailyCompleted).toBe(0.5);
    expect(snapshot.dailyProgress).toBe(25);
    expect(snapshot.pageProgress).toBe(8.8);
    expect(snapshot.weekReadDays[6]).toBe(true);
    expect(snapshot.weekCompletedDays).toBe(1);
  });

  it('clamps out-of-range and NaN pages to 1..totalPages', () => {
    for (const [input, expected] of [
      [0, 1],
      [-10, 1],
      [Number.NaN, 1],
      [9999, 604],
    ] as const) {
      const snapshot = buildWidgetSnapshot({
        page: input,
        riwaya: 'hafs',
        dailyGoal: 1,
        dailyTracker: { value: 0, date: TODAY },
        paper: 'paper',
        today: TODAY,
      });
      expect(snapshot.page).toBe(expected);
      expect(snapshot.deepLink).toBe('myapp:///');
    }
    const libya = buildWidgetSnapshot({
      page: 9999,
      riwaya: 'qalon-libya-awqaf',
      today: TODAY,
    });
    expect(libya.totalPages).toBe(612);
    expect(libya.page).toBe(612);
  });

  it('computes 30-day, 90-day and weekly reading days from history and today', () => {
    const snapshot = buildWidgetSnapshot({
      page: 1,
      riwaya: 'hafs',
      dailyGoal: 1,
      dailyTracker: { value: 1, date: TODAY },
      history: [
        { date: 'Sun Dec 13 2026', hizbsCompleted: 0, pagesRead: 4 },
        { date: 'Sat Dec 12 2026', hizbsCompleted: 1, pagesRead: 3 },
        { date: 'Tue Dec 08 2026', hizbsCompleted: 0, pagesRead: 0 },
        { date: 'Sun Nov 01 2026', hizbsCompleted: 2, pagesRead: 4 },
        { date: 'Sun Aug 01 2026', hizbsCompleted: 5, pagesRead: 5 },
      ],
      paper: 'paper',
      today: TODAY,
    });
    expect(snapshot.weekReadDays).toEqual([
      false,
      false,
      false,
      false,
      true,
      true,
      true,
    ]);
    expect(snapshot.weekCompletedDays).toBe(3);
    expect(snapshot.monthReadDays).toBe(3);
    expect(snapshot.ninetyDayReadDays).toBe(4);
    expect(snapshot.monthProgress).toBe(7);
    expect(snapshot.ninetyDayProgress).toBe(4);
  });

  it('counts a day with only pagesRead as read and honours today pagesRead', () => {
    const snapshot = buildWidgetSnapshot({
      page: 1,
      riwaya: 'hafs',
      dailyGoal: 1,
      dailyTracker: { value: 0, date: TODAY, pagesRead: 3 },
      history: [{ date: 'Sun Dec 13 2026', hizbsCompleted: 0, pagesRead: 2 }],
      paper: 'paper',
      today: TODAY,
    });
    expect(snapshot.dailyProgress).toBe(0);
    expect(snapshot.weekReadDays[6]).toBe(true);
    expect(snapshot.weekReadDays[5]).toBe(true);
    expect(snapshot.weekCompletedDays).toBe(2);
  });

  it('uses the Warsh label and white paper palette', () => {
    const snapshot = buildWidgetSnapshot({
      page: 1,
      riwaya: 'warsh-madani',
      dailyGoal: 2,
      dailyTracker: { value: 1, date: TODAY },
      paper: 'white',
      today: TODAY,
    });

    expect(snapshot.riwayaLabel).toBe('ورش عن نافع (الأزرق)');
    expect(snapshot.dailyProgress).toBe(50);
    expect(snapshot.palette.light.background).toBe('#ffffff');
    expect(snapshot.palette.dark.background).toBe('#19191a');
  });

  it('uses the correct labels and 604 page count for newly added riwayat', () => {
    const qalun = buildWidgetSnapshot({
      page: 1,
      riwaya: 'qalun',
      today: TODAY,
    });
    expect(qalun.riwayaLabel).toBe('قالون عن نافع');
    expect(qalun.totalPages).toBe(604);

    const bazzi = buildWidgetSnapshot({
      page: 1,
      riwaya: 'bazzi',
      today: TODAY,
    });
    expect(bazzi.riwayaLabel).toBe('البزي عن ابن كثير');
    expect(bazzi.totalPages).toBe(604);
  });
});
