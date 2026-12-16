import type { Widget } from 'expo-widgets';

import type { DailyWirdWidgetProps } from './types';

const noopWidget = {
  reload() {},
  updateSnapshot() {},
  updateTimeline() {},
  getTimeline: async () => [],
  setConfigurationParameterEnum() {},
} as unknown as Widget<DailyWirdWidgetProps>;

export default noopWidget;
