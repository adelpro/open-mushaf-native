import {
  HStack,
  Image,
  ProgressView,
  Spacer,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  padding,
  progressViewStyle,
  resizable,
  tint,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { WidgetPalette } from '@/utils/widgetSnapshot';

import type { DailyWirdWidgetProps, WidgetArtwork } from './types';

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

const INITIAL_PROPS: DailyWirdWidgetProps = {
  dailyGoal: 1,
  dailyCompleted: 0,
  dailyProgress: 0,
  monthProgress: 0,
  ninetyDayProgress: 0,
  ringLightUri: '',
  ringDarkUri: '',
  deepLink: 'myapp:///tracker',
  palette: INITIAL_PALETTE,
  artwork: INITIAL_ARTWORK,
};

const DailyWirdWidget = (
  props: DailyWirdWidgetProps,
  environment: WidgetEnvironment,
) => {
  'widget';
  const isDark = environment?.colorScheme === 'dark';
  const theme = isDark ? props.palette.dark : props.palette.light;
  const dailyProgress = Number.isFinite(props.dailyProgress)
    ? Math.max(0, Math.min(100, Math.round(props.dailyProgress)))
    : 0;
  const monthProgress = Number.isFinite(props.monthProgress)
    ? Math.max(0, Math.min(100, Math.round(props.monthProgress)))
    : 0;
  const ninetyDayProgress = Number.isFinite(props.ninetyDayProgress)
    ? Math.max(0, Math.min(100, Math.round(props.ninetyDayProgress)))
    : 0;
  const ringUri = isDark ? props.ringDarkUri : props.ringLightUri;
  return (
    <VStack
      alignment="trailing"
      spacing={4}
      modifiers={[
        containerBackground(theme.background, 'widget'),
        padding({ all: 16 }),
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
          الورد اليومي
        </Text>
        {props.artwork.dropUri ? (
          <Image
            uiImage={props.artwork.dropUri}
            modifiers={[resizable(), frame({ width: 18, height: 18 })]}
          />
        ) : null}
      </HStack>
      <Spacer />
      <HStack
        alignment="center"
        spacing={16}
        modifiers={[frame({ maxWidth: Infinity })]}
      >
        <VStack alignment="leading" spacing={10}>
          <VStack alignment="leading" spacing={4}>
            <HStack spacing={6}>
              <Text
                modifiers={[
                  font({ size: 16, weight: 'bold' }),
                  foregroundStyle(theme.gold),
                ]}
              >
                {`${monthProgress}٪`}
              </Text>
              <Text
                modifiers={[
                  font({ size: 11.5, weight: 'bold' }),
                  foregroundStyle(theme.muted),
                ]}
              >
                الشهر
              </Text>
            </HStack>
            <ProgressView
              value={monthProgress / 100}
              modifiers={[
                progressViewStyle('linear'),
                tint(theme.gold),
                frame({ width: 124 }),
              ]}
            />
          </VStack>
          <VStack alignment="leading" spacing={4}>
            <HStack spacing={6}>
              <Text
                modifiers={[
                  font({ size: 16, weight: 'bold' }),
                  foregroundStyle(theme.sage),
                ]}
              >
                {`${ninetyDayProgress}٪`}
              </Text>
              <Text
                modifiers={[
                  font({ size: 11.5, weight: 'bold' }),
                  foregroundStyle(theme.muted),
                ]}
              >
                90 يوم
              </Text>
            </HStack>
            <ProgressView
              value={ninetyDayProgress / 100}
              modifiers={[
                progressViewStyle('linear'),
                tint(theme.sage),
                frame({ width: 124 }),
              ]}
            />
          </VStack>
        </VStack>
        <Spacer />
        <VStack alignment="center" spacing={2}>
          {ringUri ? (
            <Image
              uiImage={ringUri}
              modifiers={[resizable(), frame({ width: 104, height: 104 })]}
            />
          ) : (
            <Text
              modifiers={[
                font({ size: 28, weight: 'bold' }),
                foregroundStyle(theme.accent),
                frame({ width: 104, height: 104 }),
              ]}
            >
              {`${dailyProgress}٪`}
            </Text>
          )}
          <HStack spacing={4}>
            <Text
              modifiers={[
                font({ size: 12.5, weight: 'bold' }),
                foregroundStyle(theme.accent),
              ]}
            >
              {`${props.dailyCompleted}/${props.dailyGoal}`}
            </Text>
            <Text
              modifiers={[
                font({ size: 10.5, weight: 'bold' }),
                foregroundStyle(theme.muted),
              ]}
            >
              ورد اليوم
            </Text>
          </HStack>
        </VStack>
      </HStack>
      <Spacer />
    </VStack>
  );
};

export default createWidget('DailyWirdWidget', DailyWirdWidget, INITIAL_PROPS);
