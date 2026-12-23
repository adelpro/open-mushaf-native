import { Platform } from 'react-native';

import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { widgetsDirectory } from 'expo-widgets';

import type { WidgetSnapshot, WidgetThemeColors } from '@/utils/widgetSnapshot';
import { renderRingPng } from '@/utils/wirdRingPng';
import {
  SURAH_GLYPH_SOURCES,
  WIDGET_ICON_SOURCES,
} from '@/widgets/assetManifest';
import type { WidgetArtwork, WidgetRingArtwork } from '@/widgets/types';

const EMPTY_ARTWORK: WidgetArtwork = {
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

const EMPTY_RINGS: WidgetRingArtwork = {
  dailyRingLightUri: '',
  dailyRingDarkUri: '',
  pageBadgeLightUri: '',
  pageBadgeDarkUri: '',
  readingRingLightUri: '',
  readingRingDarkUri: '',
  mushafRingLightUri: '',
  mushafRingDarkUri: '',
  notificationRingLightUri: '',
  notificationRingDarkUri: '',
};

const copiedFiles = new Set<string>();

async function ensureFile(fileName: string, source: number): Promise<string> {
  if (!widgetsDirectory) return '';
  const file = new File(widgetsDirectory, fileName);
  if (!copiedFiles.has(fileName)) {
    if (!file.exists) {
      const asset = Asset.fromModule(source);
      await asset.downloadAsync();
      if (!asset.localUri) return '';
      const sourceFile = new File(asset.localUri);
      await sourceFile.copy(file);
    }
    copiedFiles.add(fileName);
  }
  return file.uri;
}

let cachedDailyKey = '';
let cachedPageKey = '';
let cachedRings: WidgetRingArtwork = EMPTY_RINGS;

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function renderDailyRingFiles(
  snapshot: WidgetSnapshot,
  theme: WidgetThemeColors,
) {
  const daily = clampPercent(snapshot.dailyProgress);
  const roundedDaily = Math.round(daily);
  return {
    daily: renderRingPng({
      progress: daily,
      radius: 40,
      stroke: 8,
      trackColor: theme.panelTrack,
      arcColor: theme.arc,
      text: `${roundedDaily}%`,
      textColor: theme.onPanel,
      maxTextWidth: 78,
      maxTextHeight: 50,
    }),
    notification: renderRingPng({
      progress: daily,
      radius: 40,
      stroke: 9,
      trackColor: theme.ringTrack,
      arcColor: theme.accent,
      text: `${roundedDaily}%`,
      textColor: theme.accent,
      maxTextWidth: 112,
      maxTextHeight: 68,
      maxTextScale: 1.8,
    }),
  };
}

function renderPageRingFiles(
  snapshot: WidgetSnapshot,
  theme: WidgetThemeColors,
) {
  const pageProgress = clampPercent(snapshot.pageProgress);
  const pageText = String(snapshot.page);
  return {
    pageBadge: renderRingPng({
      progress: pageProgress,
      radius: 43,
      stroke: 5,
      trackColor: theme.ringTrack,
      arcColor: theme.brass,
      disc: { color: theme.panel, radius: 35.5 },
      text: pageText,
      textColor: theme.onPanel,
      maxTextWidth: 112,
      maxTextHeight: 84,
      maxTextScale: 1.9,
    }),
    reading: renderRingPng({
      progress: pageProgress,
      radius: 43,
      stroke: 6.5,
      trackColor: theme.ringTrack,
      arcColor: theme.brass,
      text: pageText,
      textColor: theme.accent,
      maxTextWidth: 104,
      maxTextHeight: 72,
      maxTextScale: 1.7,
    }),
    mushaf: renderRingPng({
      progress: pageProgress,
      radius: 43,
      stroke: 6.5,
      trackColor: theme.ringTrack,
      arcColor: theme.accent,
      text: `${Math.round(pageProgress * 10) / 10}%`,
      textColor: theme.accent,
      maxTextWidth: 104,
      maxTextHeight: 52,
    }),
  };
}

export async function ensureWidgetRingArtwork(
  snapshot: WidgetSnapshot,
): Promise<WidgetRingArtwork> {
  if (Platform.OS === 'web' || !widgetsDirectory) return EMPTY_RINGS;

  const paletteTokens: string[] = [];
  for (const mode of ['light', 'dark'] as const) {
    const t = snapshot.palette[mode];
    paletteTokens.push(
      t.panel,
      t.panelTrack,
      t.arc,
      t.onPanel,
      t.ringTrack,
      t.brass,
      t.accent,
    );
  }
  const paletteKey = paletteTokens.join('|');
  const dailyKey = `${snapshot.dailyProgress}|${paletteKey}`;
  const pageKey = `${snapshot.page}|${snapshot.totalPages}|${snapshot.pageProgress}|${paletteKey}`;

  const needsDaily = dailyKey !== cachedDailyKey;
  const needsPage = pageKey !== cachedPageKey;
  if (!needsDaily && !needsPage) return cachedRings;

  try {
    const files: WidgetRingArtwork = { ...cachedRings };
    const write = async (
      baseName: string,
      bytes: Uint8Array,
    ): Promise<string> => {
      const file = new File(widgetsDirectory, baseName);
      await file.write(bytes);
      return file.uri;
    };

    for (const mode of ['light', 'dark'] as const) {
      const theme = snapshot.palette[mode];
      if (needsDaily) {
        const rendered = renderDailyRingFiles(snapshot, theme);
        if (mode === 'light') {
          files.dailyRingLightUri = await write(
            'widget-daily-ring-light.png',
            rendered.daily,
          );
          files.notificationRingLightUri = await write(
            'widget-notification-ring-light.png',
            rendered.notification,
          );
        } else {
          files.dailyRingDarkUri = await write(
            'widget-daily-ring-dark.png',
            rendered.daily,
          );
          files.notificationRingDarkUri = await write(
            'widget-notification-ring-dark.png',
            rendered.notification,
          );
        }
      }
      if (needsPage) {
        const rendered = renderPageRingFiles(snapshot, theme);
        if (mode === 'light') {
          files.pageBadgeLightUri = await write(
            'widget-page-badge-light.png',
            rendered.pageBadge,
          );
          files.readingRingLightUri = await write(
            'widget-reading-ring-light.png',
            rendered.reading,
          );
          files.mushafRingLightUri = await write(
            'widget-mushaf-ring-light.png',
            rendered.mushaf,
          );
        } else {
          files.pageBadgeDarkUri = await write(
            'widget-page-badge-dark.png',
            rendered.pageBadge,
          );
          files.readingRingDarkUri = await write(
            'widget-reading-ring-dark.png',
            rendered.reading,
          );
          files.mushafRingDarkUri = await write(
            'widget-mushaf-ring-dark.png',
            rendered.mushaf,
          );
        }
      }
    }

    cachedRings = files;
    cachedDailyKey = dailyKey;
    cachedPageKey = pageKey;
    return cachedRings;
  } catch (error) {
    console.warn('Failed to render widget rings', error);
    return EMPTY_RINGS;
  }
}

export async function ensureWidgetArtwork(
  surahNumber: number,
): Promise<WidgetArtwork> {
  if (Platform.OS === 'web' || !widgetsDirectory) return EMPTY_ARTWORK;
  try {
    const safeSurah = Number.isFinite(surahNumber)
      ? Math.min(114, Math.max(1, Math.floor(surahNumber)))
      : 1;
    const glyph = SURAH_GLYPH_SOURCES[safeSurah] ?? SURAH_GLYPH_SOURCES[1];
    const [
      bookBookmarkUri,
      dropUri,
      arrowLeftUri,
      chartLineUpUri,
      bookOpenUri,
      appIconLightUri,
      appIconDarkUri,
      surahGlyphLightUri,
      surahGlyphDarkUri,
    ] = await Promise.all([
      ensureFile(
        'widget-bare-book-bookmark.png',
        WIDGET_ICON_SOURCES.bookBookmark,
      ),
      ensureFile('widget-bare-drop.png', WIDGET_ICON_SOURCES.drop),
      ensureFile('widget-bare-arrow-left.png', WIDGET_ICON_SOURCES.arrowLeft),
      ensureFile(
        'widget-bare-chart-line-up.png',
        WIDGET_ICON_SOURCES.chartLineUp,
      ),
      ensureFile('widget-bare-book-open.png', WIDGET_ICON_SOURCES.bookOpen),
      ensureFile(
        'widget-app-icon-light-v2.png',
        WIDGET_ICON_SOURCES.appIconLight,
      ),
      ensureFile(
        'widget-app-icon-dark-v2.png',
        WIDGET_ICON_SOURCES.appIconDark,
      ),
      ensureFile(
        `widget-surah-${String(safeSurah).padStart(3, '0')}-light.png`,
        glyph.light,
      ),
      ensureFile(
        `widget-surah-${String(safeSurah).padStart(3, '0')}-dark.png`,
        glyph.dark,
      ),
    ]);
    return {
      bookBookmarkUri,
      dropUri,
      arrowLeftUri,
      chartLineUpUri,
      bookOpenUri,
      appIconLightUri,
      appIconDarkUri,
      surahGlyphLightUri,
      surahGlyphDarkUri,
    };
  } catch (error) {
    console.warn('Failed to prepare widget artwork', error);
    return EMPTY_ARTWORK;
  }
}
