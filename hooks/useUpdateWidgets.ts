import { useCallback } from 'react';
import { Platform } from 'react-native';

import { getDefaultStore } from 'jotai';

import { liveReadingEnabled } from '@/jotai/atoms';
import { syncLiveReading } from '@/services/liveReading';
import {
  ensureWidgetArtwork,
  ensureWirdRingArtwork,
} from '@/utils/widgetAssets';
import { getWidgetSnapshot } from '@/utils/widgetData';
import ContinueReadingWidget from '@/widgets/ContinueReadingWidget';
import DailyWirdWidget from '@/widgets/DailyWirdWidget';
import {
  toContinueReadingProps,
  toDailyWirdProps,
  toLiveReadingProps,
  toReadingPositionProps,
} from '@/widgets/props';
import ReadingPositionWidget from '@/widgets/ReadingPositionWidget';

export const useUpdateWidgets = () => {
  const updateWidgets = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === 'web') return true;
    try {
      const snapshot = getWidgetSnapshot();
      const artwork = await ensureWidgetArtwork(snapshot.surahNumber);
      const ringArtwork = await ensureWirdRingArtwork(snapshot);
      ReadingPositionWidget.updateSnapshot(
        toReadingPositionProps(snapshot, artwork),
      );
      DailyWirdWidget.updateSnapshot(
        toDailyWirdProps(
          snapshot,
          artwork,
          ringArtwork.lightUri,
          ringArtwork.darkUri,
        ),
      );
      ContinueReadingWidget.updateSnapshot(
        toContinueReadingProps(snapshot, artwork),
      );

      const store = getDefaultStore();
      const liveEnabled = Boolean(store.get(liveReadingEnabled));
      return await syncLiveReading(
        toLiveReadingProps(snapshot, artwork),
        liveEnabled,
      );
    } catch (error) {
      console.warn('Failed to update widgets', error);
      return false;
    }
  }, []);

  return { updateWidgets };
};
