import type { ConfigContext, ExpoConfig } from 'expo/config';

import pkg from './package.json';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? 'Open Mushaf - Mubin',
  slug: config.slug ?? 'open-mushaf-native',
  version: pkg.version,
});
