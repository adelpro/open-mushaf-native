import { removeTashkeel } from 'quran-search-engine';

import hizbMetadata from '@/assets/quran-metadata/mushaf-elmadina-hafs-assim/hizb.json';
import surahMetadata from '@/assets/quran-metadata/mushaf-elmadina-hafs-assim/surah.json';
import {
  BRAND_ACCENTS,
  type PaletteMode,
  type PaperId,
  resolveAppPalette,
} from '@/constants/Colors';
import { getMushafEdition as getEdition } from '@/constants/riwayas';
import type { DailyReadingRecord } from '@/jotai/atoms';
import type { SelectedMushafRiwaya } from '@/types/riwaya';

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
}

export interface WidgetPalette {
  light: WidgetThemeColors;
  dark: WidgetThemeColors;
}

export interface WidgetSnapshot {
  page: number;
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
  deepLink: string;
  palette: WidgetPalette;
}

export interface BuildWidgetSnapshotInput {
  page: number;
  riwaya?: SelectedMushafRiwaya;
  dailyGoal?: number;
  dailyTracker?: { value: number; date: string } | null;
  history?: readonly DailyReadingRecord[];
  paper?: PaperId;
  highContrast?: boolean;
  today?: string;
}

const TOTAL_PAGES = 604;
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_DAYS = 30;
const NINETY_DAYS = 90;

type SurahMeta = {
  number: number;
  name: string;
  startingPage: number;
};
type HizbMeta = { number: number; startingPage: number };

const SUWAH_META = surahMetadata as SurahMeta[];
const HIZB_META = hizbMetadata as HizbMeta[];

function clampPage(page: number): number {
  if (!Number.isFinite(page)) return 1;
  return Math.max(1, Math.min(TOTAL_PAGES, Math.floor(page)));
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
  return {
    background: palette.card,
    card: palette.ivory,
    accent: mode === 'dark' ? accents.primaryLight : accents.primary,
    secondary: accents.secondary,
    gold: mode === 'dark' ? '#A0A07E' : '#B59B63',
    goldText: mode === 'dark' ? '#C3BA97' : '#8C7350',
    sage: mode === 'dark' ? '#7FBDB1' : '#62A49B',
    muted: palette.icon,
    text: palette.text,
    hairline: palette.hairline,
  };
}

export function buildWidgetSnapshot(
  input: BuildWidgetSnapshotInput,
): WidgetSnapshot {
  const page = clampPage(input.page);
  const riwaya = input.riwaya ?? 'hafs';
  const dailyGoal = sanitizeDailyGoal(input.dailyGoal);
  const today = input.today ?? new Date().toDateString();
  const todayMs = parseDay(today);
  const trackerFresh = input.dailyTracker?.date === today;
  const rawCompleted =
    trackerFresh && Number.isFinite(input.dailyTracker?.value)
      ? Math.max(0, Math.floor(input.dailyTracker!.value))
      : 0;
  const dailyCompleted = Math.min(dailyGoal, rawCompleted);
  const dailyProgress = Math.round((dailyCompleted / dailyGoal) * 100);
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
  const surah = resolveSurah(page);
  const hizb = resolveHizb(page);
  const paper = input.paper ?? 'paper';
  const highContrast = Boolean(input.highContrast);
  const edition = getEdition(riwaya);

  return {
    page,
    surahNumber: surah.number,
    surahName: surah.name,
    hizb,
    juz: Math.ceil(hizb / 2),
    riwayaLabel: edition.title,
    dailyGoal,
    dailyCompleted,
    dailyProgress,
    monthProgress,
    ninetyDayProgress,
    deepLink: 'myapp:///',
    palette: {
      light: buildTheme(paper, 'light', highContrast),
      dark: buildTheme(paper, 'dark', highContrast),
    },
  };
}
