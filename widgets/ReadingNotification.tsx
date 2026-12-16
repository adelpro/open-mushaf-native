import type { CustomNotificationFactory } from 'expo-widgets';

import type { LiveReadingProps } from './types';

const noopFactory = {
  name: 'ReadingNotification',
  post: async () => ({
    id: 'reading-live',
    getProps: async () => ({}),
    update: async () => undefined,
    cancel: async () => undefined,
  }),
  get: async () => null,
  getActive: async () => [],
  cancelAll: async () => undefined,
} as unknown as CustomNotificationFactory<LiveReadingProps>;

export default noopFactory;
