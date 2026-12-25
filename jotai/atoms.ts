import { atom } from 'jotai/vanilla';
import { observe } from 'jotai-effect';
import type {
  NumberingSystem,
  OrnamentChoice,
  SurahNameFontId,
} from 'open-quran-view/view/rn';

import {
  DEFAULT_PINNED_TOP_MENU_ACTIONS,
  type TopMenuActionId,
} from '@/components/TopMenu/actionsRegistry';
import { type AppearanceColorScheme, type PaperId } from '@/constants/Colors';
import { type AudioRiwayaFamily } from '@/constants/riwayas';
import { TafseerKey } from '@/constants/TafseerCdn';
import { Reminder, TafseerTabs } from '@/types';
import { type ReadingMode } from '@/types/reading-mode';
import { type SelectedMushafRiwaya } from '@/types/riwaya';
import {
  type AudioStreamQuality,
  DEFAULT_AUDIO_STREAM_QUALITY,
} from '@/utils/audioQuality';
import { type BookViewMode, DEFAULT_BOOK_VIEW_MODE } from '@/utils/bookView';
import {
  isBottomMenuVisibleForMode,
  type ReaderDisplayMode,
} from '@/utils/displayMode';
import { DEFAULT_PAGE_FIT_MODE, type PageFitMode } from '@/utils/pageFitMode';

import { createAtomWithStorage } from './createAtomWithStorage';

export const mushafAhkamEnabled = createAtomWithStorage<boolean>(
  'MushafAhkamEnabled',
  true,
);
export const mushafNumberingSystem = createAtomWithStorage<NumberingSystem>(
  'MushafNumberingSystem',
  'auto',
);
export const mushafOrnamentStyle = createAtomWithStorage<OrnamentChoice>(
  'MushafOrnamentStyle',
  'auto',
);
export const mushafSurahNameFont = createAtomWithStorage<SurahNameFontId>(
  'MushafSurahNameFont',
  'v4',
);

/** Chosen word-text face per layout (`layoutId` → variant id). Empty = layout default. */
export const mushafFontVariantByLayout = createAtomWithStorage<
  Record<string, string>
>('MushafFontVariantByLayout', {});

export const readerDisplayMode = createAtomWithStorage<ReaderDisplayMode>(
  'ReaderDisplayMode',
  'normal',
);

export const bottomMenuState = atom(
  (get) => isBottomMenuVisibleForMode(get(readerDisplayMode)),
  (_get, set, update: boolean | ((prev: boolean) => boolean)) => {
    const prevVisible = isBottomMenuVisibleForMode(_get(readerDisplayMode));
    const nextVisible =
      typeof update === 'function' ? update(prevVisible) : update;
    set(readerDisplayMode, nextVisible ? 'normal' : 'fullscreen');
  },
);
export const advancedSearch = createAtomWithStorage<boolean>(
  'AdvancedSearch',
  false,
);
export const currentSavedPage = createAtomWithStorage<number>(
  'CurrentSavedPage',
  1,
);
export const finishedTutorial = createAtomWithStorage<boolean | undefined>(
  'FinishedTutorial',
  undefined,
);
export const mushafRiwaya = createAtomWithStorage<
  SelectedMushafRiwaya | undefined
>('MushafRiwaya', 'hafs');
export const readingMode = createAtomWithStorage<ReadingMode>(
  'ReadingMode',
  'horizontal',
);
export const bookViewMode = createAtomWithStorage<BookViewMode>(
  'BookViewMode',
  DEFAULT_BOOK_VIEW_MODE,
);
export const pageFitMode = createAtomWithStorage<PageFitMode>(
  'PageFitMode',
  DEFAULT_PAGE_FIT_MODE,
);
export const tafseerTab = createAtomWithStorage<TafseerTabs>(
  'TafseerTab',
  'katheer',
);
export type TafseerMode = 'word' | 'ayah';
export const tafseerMode = createAtomWithStorage<TafseerMode>(
  'TafseerMode',
  'word',
);
export const wordTafseerTab = createAtomWithStorage<TafseerKey>(
  'WordTafseerTab',
  'quran-words',
);
export const flipSound = createAtomWithStorage<boolean>('FlipSound', false);
export const currentAppVersion = createAtomWithStorage<string | undefined>(
  'CurrentAppVersion',
  undefined,
);
export const mushafContrast = createAtomWithStorage<number>(
  'MushafContrast',
  0.5,
);
export const hizbNotification = createAtomWithStorage<number>(
  'HizbNotification',
  0,
);
export const dailyTrackerGoal = createAtomWithStorage<number>(
  'DailyTrackerGoal',
  1,
);
export const showTrackerNotification = createAtomWithStorage<boolean>(
  'ShowTrackerNotification',
  false,
);
export const liveReadingEnabled = createAtomWithStorage<boolean>(
  'LiveReadingEnabled',
  false,
);
export const panGestureSensitivity = createAtomWithStorage<number>(
  'PanGestureSensitivity',
  1.5,
);

// Type declarations
export type DailyTrackerProgress = {
  value: number;
  pagesRead?: number;
  date: string;
};

// Daily tracker with reset if date changed
export const dailyTrackerCompleted =
  createAtomWithStorage<DailyTrackerProgress>('DailyTrackerCompleted', {
    value: 0,
    pagesRead: 0,
    date: new Date().toDateString(),
  });

export type HizbNotificationMilestone = {
  multiple: number;
  date: string;
};

export const hizbNotificationLastMultiple =
  createAtomWithStorage<HizbNotificationMilestone>(
    'HizbNotificationLastMultiple',
    {
      multiple: 0,
      date: new Date().toDateString(),
    },
  );

export type DailyReadingRecord = {
  hizbsCompleted: number;
  pagesRead: number;
  date: string;
  // Only populated for weekly-aggregated records so the chart can render
  // "D-D" range labels. Absent on raw daily entries in `readingHistory`.
  weekStart?: string;
  // 1..7; <7 means the bucket is a partial week (only happens for the
  // trailing bucket when the period isn't a multiple of 7).
  daysInBucket?: number;
  // `true` when this slot has a real record (either from `readingHistory`
  // or from today's `dailyTrackerCompleted`). `false` when the slot was
  // padded with zeros because the user wasn't tracking yet. Drives the
  // "no record" visual treatment and the average calculation so a user
  // who started tracking 22 days ago doesn't see their stats diluted by
  // 68 untracked days in a 90-day window.
  hasRecord?: boolean;
};

export const readingHistory = createAtomWithStorage<DailyReadingRecord[]>(
  'ReadingHistory',
  [],
);

// Yesterday page logic with async init and sync to currentSavedPage
type PageWithDate = {
  value: number;
  date: string;
};

export const yesterdayPage = createAtomWithStorage<PageWithDate>(
  'YesterdayPage',
  {
    value: 1,
    date: new Date().toDateString(),
  },
);

/// Top menu persist atom
export const topMenuState = createAtomWithStorage<boolean>(
  'TopMenuState',
  false,
);

// Top menu auto-hide effect
observe((get, set) => {
  const duration = parseInt(
    process.env.EXPO_PUBLIC_TOP_MENU_HIDE_DURATION_MS || '5000',
    10,
  );
  if (get(topMenuState)) {
    const timerId = setTimeout(() => {
      set(topMenuState, false);
    }, duration);

    return () => clearTimeout(timerId);
  }
});

// App theme: 'emerald' | 'minimal'
export const appearancePaper = createAtomWithStorage<PaperId>(
  'AppearancePaper',
  'paper',
);

export const appearanceHighContrast = createAtomWithStorage<boolean>(
  'AppearanceHighContrast',
  false,
);

export const appColorScheme = createAtomWithStorage<AppearanceColorScheme>(
  'AppColorScheme',
  'system',
);

/** Clipped scale factor for the rendered mushaf page (T26), 0.85-1.10. Default 1.10 crops the printed page margins for a larger readable glyph size without touching the 15-line grid. */
export const mushafTextScale = createAtomWithStorage<number>(
  'MushafTextScale',
  1.1,
);

// ReadingPositionBanner
export const readingBannerCollapsedState = createAtomWithStorage<boolean>(
  'ReadingBannerCollapsedState',
  false,
);

// Reading reminders
export const WIRD_FOLLOW_UP_REMINDER: Reminder = {
  id: 'preset-wird-follow-up',
  title: 'متابعة الورد اليومي',
  body: 'لم تُكمل وردك اليومي بعد، يمكنك المتابعة الآن',
  enabled: false,
  hour: 22,
  minute: 0,
  type: 'daily',
  preset: 'wird',
};

const DEFAULT_REMINDERS: Reminder[] = [
  {
    id: 'preset-wird',
    title: 'الورد اليومي',
    body: 'حان وقت قراءة وردك اليومي',
    enabled: false,
    hour: 20,
    minute: 0,
    type: 'daily',
    preset: 'wird',
  },
  WIRD_FOLLOW_UP_REMINDER,
  {
    id: 'preset-mulk',
    title: 'سورة الملك',
    body: 'لا تنسَ قراءة سورة الملك قبل النوم',
    enabled: false,
    hour: 21,
    minute: 0,
    type: 'daily',
    preset: 'mulk',
  },
  {
    id: 'preset-kahf',
    title: 'سورة الكهف',
    body: 'لا تنسَ قراءة سورة الكهف — يوم الجمعة',
    enabled: false,
    hour: 10,
    minute: 0,
    type: 'weekly',
    dayOfWeek: 6,
    preset: 'kahf',
  },
];

export const remindersAtom = createAtomWithStorage<Reminder[]>(
  'Reminders',
  DEFAULT_REMINDERS,
);

// Multi-bookmark system
export type Bookmark = {
  id: string;
  page: number;
  label: string;
  createdAt: string;
};

export const bookmarks = createAtomWithStorage<Bookmark[]>('Bookmarks', []);

export const passengerMotionCuesEnabled = createAtomWithStorage<boolean>(
  'PassengerMotionCuesEnabled',
  false,
);

export const downloadedTafseers = createAtomWithStorage<TafseerKey[]>(
  'DownloadedTafseers',
  [],
);
export const firstLaunchSeenDownloads = createAtomWithStorage<boolean>(
  'FirstLaunchSeenDownloads',
  false,
);

// Synchronized MP3Quran v4 audio player
export type AudioPlaybackRate = 1 | 1.25 | 1.5;
export type AudioRepeatMode = 'off' | 'ayah' | 'page';
export type AudioTargetAyah = {
  surah: number;
  aya: number;
  wordPosition?: number;
  requestId?: number;
};
export type AudioActiveAyah = {
  surah: number;
  aya: number;
};
export type AudioActiveWord = {
  surah: number;
  aya: number;
  position: number;
};
export type SelectedRecitationByRiwaya = Partial<
  Record<AudioRiwayaFamily, string>
> & {
  hafs: string;
  warsh: string;
};

export const selectedRecitationCode =
  createAtomWithStorage<SelectedRecitationByRiwaya>(
    'SelectedRecitationCodeV4',
    {
      hafs: 'mishary-alafasy/r1',
      warsh: 'yassen-jazairi/r1',
      qalun: 'mahmoud-husary/r5',
      duri: 'mahmoud-husary/r4',
      susi: 'abdulrasheed-sufi/r2',
      shubah: 'ali-hudhaifi/r3',
      bazzi: 'ahmad-deeban/r4',
    },
  );
export const pinnedReciterCodes = createAtomWithStorage<string[]>(
  'PinnedReciterCodes',
  [],
);
export const audioPlaybackRate = createAtomWithStorage<AudioPlaybackRate>(
  'AudioPlaybackRate',
  1,
);
export const audioStreamQuality = createAtomWithStorage<AudioStreamQuality>(
  'AudioStreamQuality',
  DEFAULT_AUDIO_STREAM_QUALITY,
);
export const audioRepeatMode = createAtomWithStorage<AudioRepeatMode>(
  'AudioRepeatMode',
  'off',
);
export const audioAutoPageTurn = createAtomWithStorage<boolean>(
  'AudioAutoPageTurn',
  true,
);
export const audioContinueNextSurah = createAtomWithStorage<boolean>(
  'AudioContinueNextSurah',
  true,
);
export const audioAyahHighlightEnabled = createAtomWithStorage<boolean>(
  'AudioAyahHighlightEnabled',
  true,
);

// Non-persisted session controls for the docked mini-player and ahkam bar
export const audioPlayerVisible = atom<boolean>(false);
export const ahkamPanelVisible = atom<boolean>(false);
export const audioTargetAyah = atom<AudioTargetAyah | null>(null);
export const audioActiveAyah = atom<AudioActiveAyah | null>(null);
export const audioActiveWord = atom<AudioActiveWord | null>(null);

// TopMenu pinned actions (max 3 pinned + fixed More button = 4 visible icons)
export const pinnedTopMenuActions = createAtomWithStorage<TopMenuActionId[]>(
  'PinnedTopMenuActions',
  DEFAULT_PINNED_TOP_MENU_ACTIONS,
);

export const autoRestartKhatm = createAtomWithStorage<boolean>(
  'AutoRestartKhatm',
  false,
);

// About screen persisted accordion state (sections default to expanded when absent)
export const aboutExpandedSections = createAtomWithStorage<
  Record<string, boolean>
>('AboutExpandedSections', {});
