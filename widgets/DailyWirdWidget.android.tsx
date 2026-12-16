import {
  Box,
  Column,
  Image,
  Row,
  Spacer,
  Text,
} from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  openURL,
  padding,
  paddingAll,
  size,
  width,
} from '@expo/ui/jetpack-compose/modifiers';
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
    <Column
      horizontalAlignment="end"
      verticalAlignment="center"
      modifiers={[
        fillMaxSize(),
        background(theme.background),
        cornerRadius(28),
        paddingAll(16),
        openURL(props.deepLink),
      ]}
    >
      <Row
        horizontalAlignment="end"
        verticalAlignment="center"
        modifiers={[fillMaxWidth()]}
      >
        <Text
          color={theme.accent}
          style={{ fontSize: 12, fontWeight: '600' }}
          modifiers={[padding(0, 0, 8, 0)]}
        >
          الورد اليومي
        </Text>
        {props.artwork.dropUri ? (
          <Image
            source={{ uri: props.artwork.dropUri }}
            contentScale="fit"
            modifiers={[size(18, 18)]}
          />
        ) : null}
      </Row>
      <Row
        horizontalAlignment="center"
        verticalAlignment="center"
        modifiers={[fillMaxWidth(), padding(0, 8, 0, 0)]}
      >
        <Column horizontalAlignment="start" verticalAlignment="center">
          <Text
            color={theme.accent}
            style={{ fontSize: 15, fontWeight: '700' }}
            modifiers={[padding(0, 0, 0, 8)]}
          >
            {dailyProgress + '٪'}
          </Text>
          <Text
            color={theme.gold}
            style={{ fontSize: 15, fontWeight: '700' }}
            modifiers={[padding(0, 0, 0, 8)]}
          >
            {monthProgress + '٪'}
          </Text>
          <Text color={theme.sage} style={{ fontSize: 15, fontWeight: '700' }}>
            {ninetyDayProgress + '٪'}
          </Text>
        </Column>
        <Spacer modifiers={[width(40)]} />
        <Column horizontalAlignment="end" verticalAlignment="center">
          <Row
            horizontalAlignment="end"
            verticalAlignment="center"
            modifiers={[padding(0, 0, 0, 8)]}
          >
            <Text
              color={theme.text}
              style={{ fontSize: 12.5, fontWeight: '600' }}
              modifiers={[padding(0, 0, 6, 0)]}
            >
              اليوم
            </Text>
            <Box
              modifiers={[
                size(8, 8),
                background(theme.accent),
                cornerRadius(4),
              ]}
            />
          </Row>
          <Row
            horizontalAlignment="end"
            verticalAlignment="center"
            modifiers={[padding(0, 0, 0, 8)]}
          >
            <Text
              color={theme.text}
              style={{ fontSize: 12.5, fontWeight: '600' }}
              modifiers={[padding(0, 0, 6, 0)]}
            >
              الشهر
            </Text>
            <Box
              modifiers={[size(8, 8), background(theme.gold), cornerRadius(4)]}
            />
          </Row>
          <Row horizontalAlignment="end" verticalAlignment="center">
            <Text
              color={theme.text}
              style={{ fontSize: 12.5, fontWeight: '600' }}
              modifiers={[padding(0, 0, 6, 0)]}
            >
              90 يوم
            </Text>
            <Box
              modifiers={[size(8, 8), background(theme.sage), cornerRadius(4)]}
            />
          </Row>
        </Column>
        <Spacer modifiers={[width(36)]} />
        {ringUri ? (
          <Image
            source={{ uri: ringUri }}
            contentScale="fit"
            modifiers={[size(96, 96)]}
          />
        ) : null}
      </Row>
    </Column>
  );
};

export default createWidget('DailyWirdWidget', DailyWirdWidget, INITIAL_PROPS);
