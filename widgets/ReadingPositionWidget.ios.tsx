import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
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

import type { ReadingPositionWidgetProps, WidgetArtwork } from './types';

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

const INITIAL_PROPS: ReadingPositionWidgetProps = {
  page: 1,
  surahName: 'سورة الفاتحة',
  surahNumber: 1,
  hizb: 1,
  juz: 1,
  riwayaLabel: 'حفص',
  deepLink: 'myapp:///',
  palette: INITIAL_PALETTE,
  artwork: INITIAL_ARTWORK,
};

const ReadingPositionWidget = (
  props: ReadingPositionWidgetProps,
  environment: WidgetEnvironment,
) => {
  'widget';
  const isDark = environment?.colorScheme === 'dark';
  const theme = isDark ? props.palette.dark : props.palette.light;
  const glyphUri = isDark
    ? props.artwork.surahGlyphDarkUri
    : props.artwork.surahGlyphLightUri;
  return (
    <VStack
      alignment="trailing"
      spacing={4}
      modifiers={[
        containerBackground(theme.background, 'widget'),
        padding({ all: 18 }),
        frame({ maxWidth: Infinity, alignment: 'trailing' }),
        widgetURL(props.deepLink),
      ]}
    >
      <HStack
        spacing={8}
        modifiers={[frame({ maxWidth: Infinity, alignment: 'trailing' })]}
      >
        <Text
          modifiers={[
            font({ size: 12, weight: 'semibold' }),
            foregroundStyle(theme.accent),
          ]}
        >
          موضع القراءة
        </Text>
        {props.artwork.bookBookmarkUri ? (
          <Image
            uiImage={props.artwork.bookBookmarkUri}
            modifiers={[resizable(), frame({ width: 18, height: 18 })]}
          />
        ) : null}
      </HStack>
      <Spacer />
      <HStack
        alignment="center"
        spacing={0}
        modifiers={[frame({ maxWidth: Infinity })]}
      >
        <Text
          modifiers={[
            font({ size: 50, weight: 'bold' }),
            foregroundStyle(theme.accent),
          ]}
        >
          {`${props.page}`}
        </Text>
        <Spacer />
        <VStack alignment="trailing" spacing={2}>
          {glyphUri ? (
            <Image
              uiImage={glyphUri}
              modifiers={[resizable(), frame({ width: 86, height: 44 })]}
            />
          ) : null}
          <Text
            modifiers={[
              font({ size: 19, weight: 'bold' }),
              foregroundStyle(theme.accent),
              lineLimit(1),
              minimumScaleFactor(0.7),
            ]}
          >
            {props.surahName}
          </Text>
          <Text
            modifiers={[
              font({ size: 11.5, weight: 'medium' }),
              foregroundStyle(theme.muted),
            ]}
          >
            {`الحزب ${props.hizb}  ·  الجزء ${props.juz}`}
          </Text>
        </VStack>
      </HStack>
      <Spacer />
    </VStack>
  );
};

export default createWidget(
  'ReadingPositionWidget',
  ReadingPositionWidget,
  INITIAL_PROPS,
);
