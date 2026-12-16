import type { Widget } from 'expo-widgets';

import type { ContinueReadingWidgetProps } from './types';

const noopWidget = {
  reload() {},
  updateSnapshot() {},
  updateTimeline() {},
  getTimeline: async () => [],
  setConfigurationParameterEnum() {},
} as unknown as Widget<ContinueReadingWidgetProps>;

export default noopWidget;
