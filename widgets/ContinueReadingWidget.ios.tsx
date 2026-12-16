import { HStack, Image, Rectangle, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  minimumScaleFactor,
  padding,
  resizable,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { WidgetPalette } from '@/utils/widgetSnapshot';

import type { ContinueReadingWidgetProps, WidgetArtwork } from './types';

const INITIAL_PALETTE: WidgetPalette = {
  light: {
    background: '#F9F6EF',
    card: '#FFFFFF',
    accent: '#1E5243',
    secondary: '#C2B280',
    gold: '#B59B63',
    goldText: '#8C7350',
    sage: '#62A49B',
    muted: '#726D60',
    text: '#2B2925',
    hairline: '#E5DFD2',
  },
  dark: {
    background: '#2E2E2E',
    card: '#1E1E1E',
    accent: '#62A49B',
    secondary: '#A0A07E',
    gold: '#A0A07E',
    goldText: '#C3BA97',
    sage: '#7FBDB1',
    muted: '#B9B6AE',
    text: '#EDEDED',
    hairline: '#3F3F3F',
  },
};

const INITIAL_ARTWORK: WidgetArtwork = {
  bookBookmarkUri: '',
  dropUri: '',
  arrowLeftUri: '',
  appIconLightUri: '',
  appIconDarkUri: '',
  surahGlyphLightUri: '',
  surahGlyphDarkUri: '',
};

const INITIAL_PROPS: ContinueReadingWidgetProps = {
  page: 1,
  surahName: 'سورة الفاتحة',
  surahNumber: 1,
  deepLink: 'myapp:///',
  palette: INITIAL_PALETTE,
  artwork: INITIAL_ARTWORK,
};

const ContinueReadingWidget = (
  props: ContinueReadingWidgetProps,
  environment: WidgetEnvironment,
) => {
  'widget';
  const isDark = environment?.colorScheme === 'dark';
  const theme = isDark ? props.palette.dark : props.palette.light;
  const glyphUri = isDark
    ? props.artwork.surahGlyphDarkUri
    : props.artwork.surahGlyphLightUri;
  const appIconUri = isDark
    ? props.artwork.appIconDarkUri
    : props.artwork.appIconLightUri;
  return (
    <VStack
      alignment="trailing"
      spacing={2}
      modifiers={[
        containerBackground(theme.background, 'widget'),
        padding({ all: 14 }),
        frame({
          maxWidth: Infinity,
          maxHeight: Infinity,
          alignment: 'trailing',
        }),
        widgetURL(props.deepLink),
      ]}
    >
      <HStack
        spacing={6}
        modifiers={[frame({ maxWidth: Infinity, alignment: 'trailing' })]}
      >
        <Text
          modifiers={[
            font({ size: 10.5, weight: 'semibold' }),
            foregroundStyle(theme.accent),
          ]}
        >
          المصحف المفتوح
        </Text>
        {appIconUri ? (
          <Image
            uiImage={appIconUri}
            modifiers={[resizable(), frame({ width: 20, height: 20 })]}
          />
        ) : null}
      </HStack>
      {glyphUri ? (
        <HStack
          modifiers={[frame({ maxWidth: Infinity, alignment: 'trailing' })]}
        >
          <Image
            uiImage={glyphUri}
            modifiers={[resizable(), frame({ width: 68, height: 35 })]}
          />
        </HStack>
      ) : null}
      <Text
        modifiers={[
          font({ size: 49, weight: 'bold' }),
          foregroundStyle(theme.accent),
          frame({ maxWidth: Infinity, alignment: 'trailing' }),
        ]}
      >
        {`${props.page}`}
      </Text>
      <Text
        modifiers={[
          font({ size: 11.5, weight: 'semibold' }),
          foregroundStyle(theme.text),
          lineLimit(1),
          minimumScaleFactor(0.7),
          frame({ maxWidth: Infinity, alignment: 'trailing' }),
        ]}
      >
        {props.surahName}
      </Text>
      <Rectangle
        modifiers={[
          frame({ maxWidth: Infinity, minHeight: 1, maxHeight: 1 }),
          foregroundStyle(theme.hairline),
        ]}
      />
      <HStack
        spacing={6}
        modifiers={[frame({ maxWidth: Infinity, alignment: 'trailing' })]}
      >
        {props.artwork.arrowLeftUri ? (
          <Image
            uiImage={props.artwork.arrowLeftUri}
            modifiers={[resizable(), frame({ width: 13, height: 13 })]}
          />
        ) : null}
        <Text
          modifiers={[
            font({ size: 9.5, weight: 'semibold' }),
            foregroundStyle(theme.goldText),
          ]}
        >
          متابعة القراءة
        </Text>
      </HStack>
    </VStack>
  );
};

export default createWidget(
  'ContinueReadingWidget',
  ContinueReadingWidget,
  INITIAL_PROPS,
);
