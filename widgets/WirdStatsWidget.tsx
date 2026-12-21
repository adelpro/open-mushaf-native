import type { Widget } from 'expo-widgets';

import type { WirdStatsWidgetProps } from './types';

const noopWidget = {
  reload() {},
  updateSnapshot() {},
  updateTimeline() {},
  getTimeline: async () => [],
  setConfigurationParameterEnum() {},
} as unknown as Widget<WirdStatsWidgetProps>;

export default noopWidget;
