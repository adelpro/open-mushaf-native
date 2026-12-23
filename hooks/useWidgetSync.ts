import { useEffect, useRef } from 'react';

import { useAtomValue } from 'jotai/react';

import {
  appearanceHighContrast,
  appearancePaper,
  currentSavedPage,
  dailyTrackerCompleted,
  dailyTrackerGoal,
  liveReadingEnabled,
  mushafRiwaya,
} from '@/jotai/atoms';

import { useUpdateWidgets } from './useUpdateWidgets';

const WIDGET_SYNC_DEBOUNCE_MS = 500;

export function useWidgetSync() {
  const { updateWidgets } = useUpdateWidgets();
  const page = useAtomValue(currentSavedPage);
  const riwaya = useAtomValue(mushafRiwaya);
  const dailyGoal = useAtomValue(dailyTrackerGoal);
  const dailyCompleted = useAtomValue(dailyTrackerCompleted);
  const paper = useAtomValue(appearancePaper);
  const highContrast = useAtomValue(appearanceHighContrast);
  const live = useAtomValue(liveReadingEnabled);
  const hasSyncedOnceRef = useRef(false);

  useEffect(() => {
    // Run the initial sync soon after mount; debounce subsequent page flips so
    // PNG ring rendering and widget broadcasts never stall page turns.
    const delay = hasSyncedOnceRef.current ? WIDGET_SYNC_DEBOUNCE_MS : 100;
    const timer = setTimeout(() => {
      hasSyncedOnceRef.current = true;
      void updateWidgets();
    }, delay);
    return () => clearTimeout(timer);
  }, [
    updateWidgets,
    page,
    riwaya,
    dailyGoal,
    dailyCompleted,
    paper,
    highContrast,
    live,
  ]);
}
