import { Image, Text, VStack } from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  padding,
  resizable,
  shapes,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import { INITIAL_ARTWORK, INITIAL_PALETTE } from './initialProps';
import type { ContinueReadingWidgetProps } from './types';

const INITIAL_PROPS: ContinueReadingWidgetProps = {
  page: 1,
  surahName: 'سورة الفاتحة',
  surahNumber: 1,
  pageBadgeLightUri: '',
  pageBadgeDarkUri: '',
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
  const badgeUri = isDark ? props.pageBadgeDarkUri : props.pageBadgeLightUri;
  return (
    <VStack
      alignment="center"
      spacing={4}
      modifiers={[
        containerBackground(theme.background, 'widget'),
        padding({ all: 12 }),
        frame({
          maxWidth: Infinity,
          maxHeight: Infinity,
          alignment: 'center',
        }),
        widgetURL(props.deepLink),
      ]}
    >
      {glyphUri ? (
        <Image
          uiImage={glyphUri}
          modifiers={[resizable(), frame({ width: 76, height: 43 })]}
        />
      ) : (
        <Text
          modifiers={[
            font({ size: 10.5, weight: 'bold' }),
            foregroundStyle(theme.accent),
            lineLimit(1),
          ]}
        >
          {props.surahName}
        </Text>
      )}
      {badgeUri ? (
        <Image
          uiImage={badgeUri}
          modifiers={[resizable(), frame({ width: 68, height: 68 })]}
        />
      ) : (
        <Text
          modifiers={[
            font({ size: 30, weight: 'bold' }),
            foregroundStyle(theme.onPanel),
            padding({ all: 14 }),
            background(theme.panel, shapes.circle()),
          ]}
        >
          {`${props.page}`}
        </Text>
      )}
      <Text
        modifiers={[
          font({ size: 10, weight: 'bold' }),
          foregroundStyle(theme.accent),
          padding({ horizontal: 12, vertical: 4 }),
          background(theme.soft, shapes.capsule()),
        ]}
      >
        متابعة القراءة
      </Text>
    </VStack>
  );
};

export default createWidget(
  'ContinueReadingWidget',
  ContinueReadingWidget,
  INITIAL_PROPS,
);
