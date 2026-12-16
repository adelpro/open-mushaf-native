import type { LiveActivityFactory } from 'expo-widgets';

import type { LiveReadingProps } from './types';

const noopFactory = {
  start() {
    return {
      getId: () => '',
      update: async () => undefined,
      end: async () => undefined,
      getPushToken: async () => null,
      addPushTokenListener: () => ({ remove() {} }),
    };
  },
  getInstances: () => [],
} as unknown as LiveActivityFactory<LiveReadingProps>;

export default noopFactory;
