import type { Widget } from 'expo-widgets';

import type { ReadingPositionWidgetProps } from './types';

const noopWidget = {
  reload() {},
  updateSnapshot() {},
  updateTimeline() {},
  getTimeline: async () => [],
  setConfigurationParameterEnum() {},
} as unknown as Widget<ReadingPositionWidgetProps>;

export default noopWidget;
