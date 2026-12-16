import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  frame,
  padding,
  resizable,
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
    ? props.dailyProgress
    : 0;
  const monthProgress = Number.isFinite(props.monthProgress)
    ? props.monthProgress
    : 0;
  const ninetyDayProgress = Number.isFinite(props.ninetyDayProgress)
    ? props.ninetyDayProgress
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
        spacing={8}
        modifiers={[frame({ maxWidth: Infinity })]}
      >
        <VStack alignment="leading" spacing={8}>
          <Text
            modifiers={[
              font({ size: 15, weight: 'bold' }),
              foregroundStyle(theme.accent),
            ]}
          >
            {`${dailyProgress}٪`}
          </Text>
          <Text
            modifiers={[
              font({ size: 15, weight: 'bold' }),
              foregroundStyle(theme.gold),
            ]}
          >
            {`${monthProgress}٪`}
          </Text>
          <Text
            modifiers={[
              font({ size: 15, weight: 'bold' }),
              foregroundStyle(theme.sage),
            ]}
          >
            {`${ninetyDayProgress}٪`}
          </Text>
        </VStack>
        <Spacer />
        <VStack alignment="trailing" spacing={8}>
          <HStack spacing={6}>
            <Text
              modifiers={[
                font({ size: 12.5, weight: 'semibold' }),
                foregroundStyle(theme.text),
              ]}
            >
              اليوم
            </Text>
            <Image systemName="circle.fill" size={7} color={theme.accent} />
          </HStack>
          <HStack spacing={6}>
            <Text
              modifiers={[
                font({ size: 12.5, weight: 'semibold' }),
                foregroundStyle(theme.text),
              ]}
            >
              الشهر
            </Text>
            <Image systemName="circle.fill" size={7} color={theme.gold} />
          </HStack>
          <HStack spacing={6}>
            <Text
              modifiers={[
                font({ size: 12.5, weight: 'semibold' }),
                foregroundStyle(theme.text),
              ]}
            >
              90 يوم
            </Text>
            <Image systemName="circle.fill" size={7} color={theme.sage} />
          </HStack>
        </VStack>
        <Spacer />
        {ringUri ? (
          <Image
            uiImage={ringUri}
            modifiers={[resizable(), frame({ width: 96, height: 96 })]}
          />
        ) : null}
      </HStack>
      <Spacer />
    </VStack>
  );
};

export default createWidget('DailyWirdWidget', DailyWirdWidget, INITIAL_PROPS);
