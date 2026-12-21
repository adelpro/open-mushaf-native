import {
  Circle,
  HStack,
  Image,
  Spacer,
  Text,
  VStack,
  ZStack,
} from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  minimumScaleFactor,
  padding,
  resizable,
  shapes,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import { INITIAL_ARTWORK, INITIAL_PALETTE } from './initialProps';
import type { ReadingPositionWidgetProps } from './types';

const INITIAL_PROPS: ReadingPositionWidgetProps = {
  page: 1,
  surahName: 'سورة الفاتحة',
  surahNumber: 1,
  hizb: 1,
  juz: 1,
  riwayaLabel: 'حفص عن عاصم',
  riwayaPillLabel: 'رواية حفص',
  hizbLabel: 'الحزب 1',
  juzLabel: 'الجزء 1',
  pageCountLabel: '1 صفحة من 604 صفحات',
  pageRingLightUri: '',
  pageRingDarkUri: '',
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
  const ringUri = isDark ? props.pageRingDarkUri : props.pageRingLightUri;
  return (
    <VStack
      alignment="trailing"
      spacing={6}
      modifiers={[
        containerBackground(theme.background, 'widget'),
        padding({ all: 16 }),
        frame({ maxWidth: Infinity, maxHeight: Infinity }),
        widgetURL(props.deepLink),
      ]}
    >
      <HStack spacing={6} modifiers={[frame({ maxWidth: Infinity })]}>
        <Text
          modifiers={[
            font({ size: 10, weight: 'bold' }),
            foregroundStyle(theme.accent),
            padding({ horizontal: 10, vertical: 4 }),
            background(theme.soft, shapes.capsule()),
          ]}
        >
          {props.riwayaPillLabel}
        </Text>
        <Spacer />
        <HStack spacing={4} alignment="center">
          <Text
            modifiers={[
              font({ size: 11.5, weight: 'bold' }),
              foregroundStyle(theme.accent),
            ]}
          >
            موضع القراءة
          </Text>
          <Image
            systemName="bookmark"
            size={12}
            color={theme.accent}
            modifiers={[]}
          />
        </HStack>
      </HStack>
      <HStack
        spacing={8}
        alignment="center"
        modifiers={[frame({ maxWidth: Infinity })]}
      >
        <VStack
          spacing={4}
          alignment="center"
          modifiers={[frame({ width: 118 })]}
        >
          <ZStack modifiers={[frame({ width: 96, height: 96 })]}>
            <Circle
              modifiers={[
                frame({ width: 96, height: 96 }),
                foregroundStyle(theme.soft),
              ]}
            />
            {ringUri ? (
              <Image
                uiImage={ringUri}
                modifiers={[resizable(), frame({ width: 74, height: 74 })]}
              />
            ) : (
              <Text
                modifiers={[
                  font({ size: 28, weight: 'bold' }),
                  foregroundStyle(theme.accent),
                ]}
              >
                {`${props.page}`}
              </Text>
            )}
          </ZStack>
          <Text
            modifiers={[
              font({ size: 9.5, weight: 'bold' }),
              foregroundStyle(theme.text),
              lineLimit(1),
              minimumScaleFactor(0.7),
            ]}
          >
            {props.pageCountLabel}
          </Text>
        </VStack>
        <Spacer />
        <VStack
          alignment="trailing"
          spacing={6}
          modifiers={[frame({ maxWidth: Infinity, alignment: 'trailing' })]}
        >
          {glyphUri ? (
            <Image
              uiImage={glyphUri}
              modifiers={[resizable(), frame({ width: 126, height: 71 })]}
            />
          ) : (
            <Text
              modifiers={[
                font({ size: 12, weight: 'bold' }),
                foregroundStyle(theme.accent),
                lineLimit(1),
                minimumScaleFactor(0.7),
              ]}
            >
              {props.surahName}
            </Text>
          )}
          <HStack spacing={6}>
            <Text
              modifiers={[
                font({ size: 10, weight: 'bold' }),
                foregroundStyle(theme.accent),
                padding({ horizontal: 10, vertical: 4 }),
                background(theme.soft, shapes.capsule()),
              ]}
            >
              {props.juzLabel}
            </Text>
            <Text
              modifiers={[
                font({ size: 10, weight: 'bold' }),
                foregroundStyle(theme.accent),
                padding({ horizontal: 10, vertical: 4 }),
                background(theme.soft, shapes.capsule()),
              ]}
            >
              {props.hizbLabel}
            </Text>
          </HStack>
        </VStack>
      </HStack>
    </VStack>
  );
};

export default createWidget(
  'ReadingPositionWidget',
  ReadingPositionWidget,
  INITIAL_PROPS,
);
