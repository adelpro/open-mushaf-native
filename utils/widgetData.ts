import { getDefaultStore } from 'jotai';

import {
  appearanceHighContrast,
  appearancePaper,
  currentSavedPage,
  dailyTrackerCompleted,
  dailyTrackerGoal,
  mushafRiwaya,
  readingHistory,
} from '@/jotai/atoms';
import {
  buildWidgetSnapshot,
  type WidgetSnapshot,
} from '@/utils/widgetSnapshot';

export function getWidgetSnapshot(): WidgetSnapshot {
  const store = getDefaultStore();
  return buildWidgetSnapshot({
    page: Number(store.get(currentSavedPage)) || 1,
    riwaya: store.get(mushafRiwaya),
    dailyGoal: store.get(dailyTrackerGoal),
    dailyTracker: store.get(dailyTrackerCompleted),
    history: store.get(readingHistory),
    paper: store.get(appearancePaper),
    highContrast: store.get(appearanceHighContrast),
  });
}
