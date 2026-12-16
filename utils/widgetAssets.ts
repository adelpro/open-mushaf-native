import { Platform } from 'react-native';

import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { widgetsDirectory } from 'expo-widgets';

import type { WidgetSnapshot } from '@/utils/widgetSnapshot';
import { renderWirdRingPng } from '@/utils/wirdRingPng';
import {
  SURAH_GLYPH_SOURCES,
  WIDGET_ICON_SOURCES,
} from '@/widgets/assetManifest';
import type { WidgetArtwork } from '@/widgets/types';

const EMPTY_ARTWORK: WidgetArtwork = {
  bookBookmarkUri: '',
  dropUri: '',
  arrowLeftUri: '',
  appIconLightUri: '',
  appIconDarkUri: '',
  surahGlyphLightUri: '',
  surahGlyphDarkUri: '',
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

let cachedRingKey = '';
let cachedRingUris = { lightUri: '', darkUri: '' };

export async function ensureWirdRingArtwork(
  snapshot: WidgetSnapshot,
): Promise<{ lightUri: string; darkUri: string }> {
  if (Platform.OS === 'web' || !widgetsDirectory) {
    return { lightUri: '', darkUri: '' };
  }
  const key = [
    snapshot.dailyProgress,
    snapshot.monthProgress,
    snapshot.ninetyDayProgress,
    snapshot.palette.light.hairline,
    snapshot.palette.light.accent,
    snapshot.palette.dark.hairline,
    snapshot.palette.dark.accent,
  ].join('|');
  if (key === cachedRingKey) return cachedRingUris;
  try {
    const lightFile = new File(widgetsDirectory, 'widget-wird-ring-light.png');
    const darkFile = new File(widgetsDirectory, 'widget-wird-ring-dark.png');
    await lightFile.write(
      renderWirdRingPng({
        dailyProgress: snapshot.dailyProgress,
        monthProgress: snapshot.monthProgress,
        ninetyDayProgress: snapshot.ninetyDayProgress,
        palette: snapshot.palette.light,
      }),
    );
    await darkFile.write(
      renderWirdRingPng({
        dailyProgress: snapshot.dailyProgress,
        monthProgress: snapshot.monthProgress,
        ninetyDayProgress: snapshot.ninetyDayProgress,
        palette: snapshot.palette.dark,
      }),
    );
    cachedRingKey = key;
    cachedRingUris = { lightUri: lightFile.uri, darkUri: darkFile.uri };
    return cachedRingUris;
  } catch (error) {
    console.warn('Failed to render wird ring', error);
    return { lightUri: '', darkUri: '' };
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
