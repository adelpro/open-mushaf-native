const { getDefaultConfig } = require('expo/metro-config');
const { FileStore } = require('metro-cache');
const os = require('os');
const path = require('path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// SVG transformer configuration
config.transformer = {
  ...config.transformer,
  babelTransformerPath: require.resolve('react-native-svg-transformer'),
};

const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rootDir = (relPath) =>
  new RegExp(
    `^${escapeRegExp(__dirname)}[/\\\\]${relPath.replace(/\//g, '[/\\\\]')}[/\\\\].*`,
  );

// Module resolution
config.resolver = {
  ...config.resolver,
  blockList: [
    /[/\\]cdn[/\\].*/,
    rootDir('dist'),
    rootDir('docs'),
    rootDir('screenshots'),
    rootDir('builds'),
    rootDir('android/app/build'),
    rootDir('android/.gradle'),
  ],
  assetExts: [
    ...new Set([
      ...config.resolver.assetExts.filter((ext) => ext !== 'svg'),
      'gz',
    ]),
  ],
  sourceExts: [
    ...new Set(['rn.ts', 'rn.tsx', ...config.resolver.sourceExts, 'svg']),
  ],

  unstable_conditionNames: ['require', 'import', 'react-native', 'default'],
};

// Cache configuration
config.cacheStores = [
  new FileStore({
    root: path.join(os.tmpdir(), 'metro-cache'),
  }),
];

module.exports = config;
