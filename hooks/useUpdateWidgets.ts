import { useCallback } from 'react';
import { Platform } from 'react-native';

import { getDefaultStore } from 'jotai';

import { liveReadingEnabled } from '@/jotai/atoms';
import { syncLiveReading } from '@/services/liveReading';
import {
  ensureWidgetArtwork,
  ensureWidgetRingArtwork,
} from '@/utils/widgetAssets';
import { getWidgetSnapshot } from '@/utils/widgetData';
import ContinueReadingWidget from '@/widgets/ContinueReadingWidget';
import DailyWirdWidget from '@/widgets/DailyWirdWidget';
import MushafProgressWidget from '@/widgets/MushafProgressWidget';
import {
  toContinueReadingProps,
  toDailyWirdProps,
  toLiveReadingProps,
  toMushafProgressProps,
  toReadingPositionProps,
  toWirdStatsProps,
} from '@/widgets/props';
import ReadingPositionWidget from '@/widgets/ReadingPositionWidget';
import WirdStatsWidget from '@/widgets/WirdStatsWidget';

export const useUpdateWidgets = () => {
  const updateWidgets = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === 'web') return true;
    try {
      const snapshot = getWidgetSnapshot();
      const artwork = await ensureWidgetArtwork(snapshot.surahNumber);
      const rings = await ensureWidgetRingArtwork(snapshot);
      ReadingPositionWidget.updateSnapshot(
        toReadingPositionProps(
          snapshot,
          artwork,
          rings.readingRingLightUri,
          rings.readingRingDarkUri,
        ),
      );
      DailyWirdWidget.updateSnapshot(
        toDailyWirdProps(
          snapshot,
          artwork,
          // Android draws the daily ring on the plain widget background (no
          // panel), so it uses the accent-on-background ring artwork.
          Platform.OS === 'android'
            ? rings.notificationRingLightUri
            : rings.dailyRingLightUri,
          Platform.OS === 'android'
            ? rings.notificationRingDarkUri
            : rings.dailyRingDarkUri,
        ),
      );
      ContinueReadingWidget.updateSnapshot(
        toContinueReadingProps(
          snapshot,
          artwork,
          rings.pageBadgeLightUri,
          rings.pageBadgeDarkUri,
        ),
      );
      WirdStatsWidget.updateSnapshot(toWirdStatsProps(snapshot, artwork));
      MushafProgressWidget.updateSnapshot(
        toMushafProgressProps(
          snapshot,
          artwork,
          rings.mushafRingLightUri,
          rings.mushafRingDarkUri,
        ),
      );

      const store = getDefaultStore();
      const liveEnabled = Boolean(store.get(liveReadingEnabled));
      return await syncLiveReading(
        toLiveReadingProps(
          snapshot,
          artwork,
          rings.notificationRingLightUri,
          rings.notificationRingDarkUri,
        ),
        liveEnabled,
      );
    } catch (error) {
      console.warn('Failed to update widgets', error);
      return false;
    }
  }, []);

  return { updateWidgets };
};
