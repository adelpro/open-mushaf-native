import { removeTashkeel } from 'quran-search-engine';

import hizbMetadata from '@/assets/quran-metadata/mushaf-elmadina-hafs-assim/hizb.json';
import surahMetadata from '@/assets/quran-metadata/mushaf-elmadina-hafs-assim/surah.json';
import {
  BRAND_ACCENTS,
  mixHex,
  type PaletteMode,
  type PaperId,
  resolveAppPalette,
} from '@/constants/Colors';
import {
  getMushafEdition as getEdition,
  type Riwaya,
  RIWAYA_PAGE_COUNTS,
  type SelectedMushafRiwaya,
} from '@/constants/riwayas';
import type { DailyReadingRecord } from '@/jotai/atoms';

export interface WidgetThemeColors {
  background: string;
  card: string;
  accent: string;
  secondary: string;
  gold: string;
  goldText: string;
  sage: string;
  muted: string;
  text: string;
  hairline: string;
  soft: string;
  tileAmber: string;
  tileMint: string;
  panel: string;
  onPanel: string;
  onPanelMuted: string;
  panelTrack: string;
  arc: string;
  ringTrack: string;
  weekTrack: string;
  weekEmptyFill: string;
  weekEmptyStroke: string;
  brass: string;
  amberBar: string;
  amberTrack: string;
  mintTrack: string;
}

export interface WidgetPalette {
  light: WidgetThemeColors;
  dark: WidgetThemeColors;
}

export interface WidgetSnapshot {
  page: number;
  totalPages: number;
  surahNumber: number;
  surahName: string;
  hizb: number;
  juz: number;
  riwayaLabel: string;
  dailyGoal: number;
  dailyCompleted: number;
  dailyProgress: number;
  monthProgress: number;
  ninetyDayProgress: number;
  weekReadDays: boolean[];
  weekCompletedDays: number;
  monthReadDays: number;
  ninetyDayReadDays: number;
  pageProgress: number;
  juzProgress: number;
  hizbProgress: number;
  deepLink: string;
  palette: WidgetPalette;
}

export interface BuildWidgetSnapshotInput {
  page: number;
  riwaya?: SelectedMushafRiwaya;
  dailyGoal?: number;
  dailyTracker?: {
    value: number;
    date: string;
    pagesRead?: number;
  } | null;
  history?: readonly DailyReadingRecord[];
  paper?: PaperId;
  highContrast?: boolean;
  today?: string;
}

const TOTAL_PAGES = 604;
const TOTAL_JUZ = 30;
const TOTAL_HIZB = 60;
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_DAYS = 30;
const NINETY_DAYS = 90;
const WEEK_DAYS = 7;

type SurahMeta = {
  number: number;
  name: string;
  startingPage: number;
};
type HizbMeta = { number: number; startingPage: number };

const SUWAH_META = surahMetadata as SurahMeta[];
const HIZB_META = hizbMetadata as HizbMeta[];

function resolveTotalPages(riwaya: SelectedMushafRiwaya): number {
  const key: Riwaya =
    riwaya === 'warsh-madani'
      ? 'warsh'
      : riwaya === 'hafs-madani'
        ? 'hafs'
        : (riwaya as Riwaya);
  return RIWAYA_PAGE_COUNTS[key] ?? TOTAL_PAGES;
}

function clampPage(page: number, totalPages: number): number {
  if (!Number.isFinite(page)) return 1;
  return Math.max(1, Math.min(totalPages, Math.floor(page)));
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function sanitizeDailyGoal(goal: number | undefined): number {
  if (!Number.isFinite(goal) || !goal || goal < 1) return 1;
  return Math.floor(goal);
}

function resolveSurah(page: number): { number: number; name: string } {
  let found = SUWAH_META[0];
  for (const surah of SUWAH_META) {
    if (surah.startingPage <= page) found = surah;
    else break;
  }
  const cleanName = removeTashkeel(found.name.normalize('NFC')).trim();
  return {
    number: found.number,
    name: cleanName ? `سورة ${cleanName}` : '',
  };
}

function resolveHizb(page: number): number {
  let hizb = 1;
  for (const entry of HIZB_META) {
    if (entry.startingPage <= page) hizb = entry.number;
    else break;
  }
  return hizb;
}

function parseDay(value: string | undefined): number | null {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? Math.floor(parsed / DAY_MS) : null;
}

function buildProgress(
  dailyGoal: number,
  todayCompleted: number,
  history: readonly DailyReadingRecord[],
  todayMs: number,
  windowDays: number,
): number {
  let total = todayCompleted;
  for (const entry of history) {
    const entryMs = parseDay(entry.date);
    if (entryMs === null) continue;
    const diff = todayMs - entryMs;
    if (diff < 0 || diff >= windowDays) continue;
    const value = Number(entry.hizbsCompleted);
    if (Number.isFinite(value) && value > 0) total += value;
  }
  const goal = dailyGoal * windowDays;
  if (goal <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((total / goal) * 100)));
}

function buildTheme(
  paper: PaperId,
  mode: PaletteMode,
  highContrast: boolean,
): WidgetThemeColors {
  const palette = resolveAppPalette(paper, mode, highContrast);
  const accents = BRAND_ACCENTS[mode];
  const isLight = mode === 'light';
  const brassText = isLight ? '#7A5F33' : '#C3BA97';
  const brass = isLight ? '#9C7C45' : '#C3BA97';
  const soft = highContrast
    ? palette.card
    : mixHex(palette.card, palette.hairline, isLight ? 0.55 : 0.6);
  const tileAmber = highContrast
    ? palette.card
    : mixHex(palette.card, accents.secondary, isLight ? 0.16 : 0.18);
  const tileMint = highContrast
    ? palette.card
    : mixHex(palette.card, accents.primaryLight, isLight ? 0.13 : 0.16);
  const ringTrack = highContrast
    ? palette.hairline
    : mixHex(palette.hairline, palette.text, isLight ? 0.06 : 0.14);
  const panel = accents.primary;
  return {
    background: palette.card,
    card: palette.ivory,
    accent: isLight ? accents.primary : accents.primaryLight,
    secondary: accents.secondary,
    gold: isLight ? '#B59B63' : '#A0A07E',
    goldText: brassText,
    sage: isLight ? '#62A49B' : '#7FBDB1',
    muted: palette.icon,
    text: palette.text,
    hairline: palette.hairline,
    soft,
    tileAmber,
    tileMint,
    panel,
    onPanel: '#FFFFFF',
    onPanelMuted: mixHex('#FFFFFF', accents.primaryLight, 0.35),
    panelTrack: mixHex(panel, accents.primaryLight, 0.32),
    arc: isLight ? accents.secondary : '#C3BA97',
    ringTrack,
    weekTrack: palette.hairline,
    weekEmptyFill: palette.card,
    weekEmptyStroke: mixHex(
      palette.hairline,
      palette.text,
      highContrast ? 0.45 : isLight ? 0.28 : 0.3,
    ),
    brass,
    amberBar: highContrast ? palette.text : brass,
    amberTrack: highContrast
      ? palette.hairline
      : mixHex(tileAmber, accents.secondary, 0.24),
    mintTrack: highContrast
      ? palette.hairline
      : mixHex(tileMint, accents.primaryLight, 0.22),
  };
}

export function buildWidgetSnapshot(
  input: BuildWidgetSnapshotInput,
): WidgetSnapshot {
  const riwaya = input.riwaya ?? 'hafs';
  const totalPages = resolveTotalPages(riwaya);
  const page = clampPage(input.page, totalPages);
  const dailyGoal = sanitizeDailyGoal(input.dailyGoal);
  const today = input.today ?? new Date().toDateString();
  const todayMs = parseDay(today);
  const trackerFresh = input.dailyTracker?.date === today;
  const rawCompleted =
    trackerFresh && Number.isFinite(input.dailyTracker?.value)
      ? Math.max(0, input.dailyTracker!.value)
      : 0;
  const dailyCompleted = Math.min(dailyGoal, rawCompleted);
  const dailyProgress = clampPercent(
    Math.round((dailyCompleted / dailyGoal) * 100),
  );
  const history = input.history ?? [];
  const windowToday = todayMs ?? parseDay(new Date().toDateString()) ?? 0;
  const monthProgress = buildProgress(
    dailyGoal,
    dailyCompleted,
    history,
    windowToday,
    MONTH_DAYS,
  );
  const ninetyDayProgress = buildProgress(
    dailyGoal,
    dailyCompleted,
    history,
    windowToday,
    NINETY_DAYS,
  );

  // A day counts as read when it recorded any hizb or page progress.
  const readByDay = new Map<number, boolean>();
  for (const entry of history) {
    const entryMs = parseDay(entry.date);
    if (entryMs === null) continue;
    const hizbs = Number(entry.hizbsCompleted);
    const pages = Number(entry.pagesRead);
    const read =
      (Number.isFinite(hizbs) && hizbs > 0) ||
      (Number.isFinite(pages) && pages > 0);
    if (read) readByDay.set(entryMs, true);
  }
  const todayRead =
    rawCompleted > 0 ||
    (trackerFresh &&
      Number.isFinite(input.dailyTracker?.pagesRead) &&
      Number(input.dailyTracker?.pagesRead) > 0);
  const wasRead = (dayMs: number): boolean => {
    if (dayMs === windowToday && todayRead) return true;
    return Boolean(readByDay.get(dayMs));
  };
  const countReadDays = (windowDays: number): number => {
    let total = 0;
    for (let offset = 0; offset < windowDays; offset++) {
      if (wasRead(windowToday - offset)) total++;
    }
    return total;
  };
  const weekReadDays: boolean[] = [];
  for (let offset = WEEK_DAYS - 1; offset >= 0; offset--) {
    weekReadDays.push(wasRead(windowToday - offset));
  }
  const weekCompletedDays = weekReadDays.filter(Boolean).length;
  const monthReadDays = countReadDays(MONTH_DAYS);
  const ninetyDayReadDays = countReadDays(NINETY_DAYS);

  const surah = resolveSurah(page);
  const hizb = resolveHizb(page);
  const juz = Math.ceil(hizb / 2);
  const paper = input.paper ?? 'paper';
  const highContrast = Boolean(input.highContrast);
  const edition = getEdition(riwaya);
  const pageProgress = Math.round((page / totalPages) * 1000) / 10;
  const juzProgress = clampPercent(Math.round((juz / TOTAL_JUZ) * 100));
  const hizbProgress = clampPercent(Math.round((hizb / TOTAL_HIZB) * 100));

  return {
    page,
    totalPages,
    surahNumber: surah.number,
    surahName: surah.name,
    hizb,
    juz,
    riwayaLabel: edition.title,
    dailyGoal,
    dailyCompleted,
    dailyProgress,
    monthProgress,
    ninetyDayProgress,
    weekReadDays,
    weekCompletedDays,
    monthReadDays,
    ninetyDayReadDays,
    pageProgress,
    juzProgress,
    hizbProgress,
    deepLink: 'myapp:///',
    palette: {
      light: buildTheme(paper, 'light', highContrast),
      dark: buildTheme(paper, 'dark', highContrast),
    },
  };
}
