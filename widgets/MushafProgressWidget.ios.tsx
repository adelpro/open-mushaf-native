import {
  HStack,
  Image,
  ProgressView,
  Spacer,
  Text,
  VStack,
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
  progressViewStyle,
  resizable,
  shapes,
  tint,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import { INITIAL_ARTWORK, INITIAL_PALETTE } from './initialProps';
import type { MushafProgressWidgetProps } from './types';

const INITIAL_PROPS: MushafProgressWidgetProps = {
  page: 1,
  totalPages: 604,
  pageProgress: 0.2,
  pageCountLabel: '1 صفحة من 604 صفحات',
  pagesReadLabel: 'أنجزت صفحة واحدة',
  hizb: 1,
  juz: 1,
  hizbLabel: 'الحزب 1 من 60',
  juzLabel: 'الجزء 1 من 30',
  juzProgress: 3,
  hizbProgress: 2,
  riwayaPillLabel: 'رواية حفص',
  ringLightUri: '',
  ringDarkUri: '',
  deepLink: 'myapp:///',
  palette: INITIAL_PALETTE,
  artwork: INITIAL_ARTWORK,
};

function clampPercent(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
}

const MushafProgressWidget = (
  props: MushafProgressWidgetProps,
  environment: WidgetEnvironment,
) => {
  'widget';
  const isDark = environment?.colorScheme === 'dark';
  const theme = isDark ? props.palette.dark : props.palette.light;
  const ringUri = isDark ? props.ringDarkUri : props.ringLightUri;
  const pageProgress = clampPercent(props.pageProgress);
  const juzProgress = clampPercent(props.juzProgress);
  const hizbProgress = clampPercent(props.hizbProgress);
  return (
    <VStack
      alignment="trailing"
      spacing={10}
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
              font({ size: 12, weight: 'bold' }),
              foregroundStyle(theme.accent),
            ]}
          >
            تقدّم المصحف
          </Text>
          <Image
            systemName="book"
            size={12}
            color={theme.accent}
            modifiers={[]}
          />
        </HStack>
      </HStack>
      <HStack
        spacing={12}
        alignment="center"
        modifiers={[frame({ maxWidth: Infinity })]}
      >
        <VStack
          alignment="trailing"
          spacing={8}
          modifiers={[frame({ maxWidth: Infinity })]}
        >
          <VStack spacing={4} modifiers={[frame({ maxWidth: Infinity })]}>
            <HStack spacing={6}>
              <Text
                modifiers={[
                  font({ size: 10, weight: 'bold' }),
                  foregroundStyle(theme.goldText),
                ]}
              >
                {`${Math.round(juzProgress)}%`}
              </Text>
              <Spacer />
              <Text
                modifiers={[
                  font({ size: 10.5, weight: 'bold' }),
                  foregroundStyle(theme.text),
                ]}
              >
                {props.juzLabel}
              </Text>
            </HStack>
            <ProgressView
              value={juzProgress / 100}
              modifiers={[
                progressViewStyle('linear'),
                tint(theme.amberBar),
                frame({ maxWidth: Infinity }),
              ]}
            />
          </VStack>
          <VStack spacing={4} modifiers={[frame({ maxWidth: Infinity })]}>
            <HStack spacing={6}>
              <Text
                modifiers={[
                  font({ size: 10, weight: 'bold' }),
                  foregroundStyle(theme.accent),
                ]}
              >
                {`${Math.round(hizbProgress)}%`}
              </Text>
              <Spacer />
              <Text
                modifiers={[
                  font({ size: 10.5, weight: 'bold' }),
                  foregroundStyle(theme.text),
                ]}
              >
                {props.hizbLabel}
              </Text>
            </HStack>
            <ProgressView
              value={hizbProgress / 100}
              modifiers={[
                progressViewStyle('linear'),
                tint(theme.accent),
                frame({ maxWidth: Infinity }),
              ]}
            />
          </VStack>
          <Text
            modifiers={[
              font({ size: 10, weight: 'bold' }),
              foregroundStyle(theme.accent),
            ]}
          >
            {props.pagesReadLabel}
          </Text>
        </VStack>
        <VStack
          alignment="center"
          spacing={2}
          modifiers={[frame({ width: 112 })]}
        >
          {ringUri ? (
            <Image
              uiImage={ringUri}
              modifiers={[resizable(), frame({ width: 84, height: 84 })]}
            />
          ) : (
            <Text
              modifiers={[
                font({ size: 20, weight: 'bold' }),
                foregroundStyle(theme.accent),
                padding({ all: 22 }),
              ]}
            >
              {`${pageProgress}%`}
            </Text>
          )}
          <Text
            modifiers={[
              font({ size: 9.5, weight: 'bold' }),
              foregroundStyle(theme.text),
              lineLimit(1),
              minimumScaleFactor(0.6),
            ]}
          >
            {props.pageCountLabel}
          </Text>
        </VStack>
      </HStack>
    </VStack>
  );
};

export default createWidget(
  'MushafProgressWidget',
  MushafProgressWidget,
  INITIAL_PROPS,
);
