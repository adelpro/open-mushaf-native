import { useEffect } from 'react';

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

export function useWidgetSync() {
  const { updateWidgets } = useUpdateWidgets();
  const page = useAtomValue(currentSavedPage);
  const riwaya = useAtomValue(mushafRiwaya);
  const dailyGoal = useAtomValue(dailyTrackerGoal);
  const dailyCompleted = useAtomValue(dailyTrackerCompleted);
  const paper = useAtomValue(appearancePaper);
  const highContrast = useAtomValue(appearanceHighContrast);
  const live = useAtomValue(liveReadingEnabled);

  useEffect(() => {
    void updateWidgets();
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
