import type { Widget } from 'expo-widgets';

import type { MushafProgressWidgetProps } from './types';

const noopWidget = {
  reload() {},
  updateSnapshot() {},
  updateTimeline() {},
  getTimeline: async () => [],
  setConfigurationParameterEnum() {},
} as unknown as Widget<MushafProgressWidgetProps>;

export default noopWidget;
