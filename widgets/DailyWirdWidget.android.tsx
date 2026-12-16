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
  height,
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
    ? Math.max(0, Math.min(100, Math.round(props.dailyProgress)))
    : 0;
  const monthProgress = Number.isFinite(props.monthProgress)
    ? Math.max(0, Math.min(100, Math.round(props.monthProgress)))
    : 0;
  const ninetyDayProgress = Number.isFinite(props.ninetyDayProgress)
    ? Math.max(0, Math.min(100, Math.round(props.ninetyDayProgress)))
    : 0;
  const monthBarWidth = Math.round((124 * monthProgress) / 100);
  const ninetyBarWidth = Math.round((124 * ninetyDayProgress) / 100);
  const ringUri = isDark ? props.ringDarkUri : props.ringLightUri;
  return (
    <Column
      horizontalAlignment="end"
      verticalAlignment="center"
      modifiers={[
        fillMaxSize(),
        background(theme.background),
        cornerRadius(28),
        paddingAll(14),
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
          style={{ fontSize: 12, fontWeight: '700' }}
          modifiers={[padding(0, 0, 6, 0)]}
        >
          الورد اليومي
        </Text>
        {props.artwork.dropUri ? (
          <Image
            source={{ uri: props.artwork.dropUri }}
            contentScale="fit"
            modifiers={[size(16, 16)]}
          />
        ) : null}
      </Row>
      <Row
        horizontalAlignment="center"
        verticalAlignment="center"
        modifiers={[fillMaxWidth(), padding(0, 6, 0, 0)]}
      >
        <Column horizontalAlignment="start" verticalAlignment="center">
          <Row horizontalAlignment="start" verticalAlignment="center">
            <Text
              color={theme.gold}
              style={{ fontSize: 16, fontWeight: '700', textAlign: 'left' }}
              modifiers={[width(42)]}
            >
              {monthProgress + '٪'}
            </Text>
            <Text
              color={theme.muted}
              style={{ fontSize: 11.5, fontWeight: '700', textAlign: 'right' }}
              modifiers={[width(82)]}
            >
              الشهر
            </Text>
          </Row>
          <Spacer modifiers={[height(4)]} />
          <Box
            modifiers={[
              width(124),
              height(4),
              background(theme.hairline),
              cornerRadius(2),
            ]}
          >
            {monthBarWidth > 0 ? (
              <Box
                modifiers={[
                  width(monthBarWidth),
                  height(4),
                  background(theme.gold),
                  cornerRadius(2),
                ]}
              />
            ) : null}
          </Box>
          <Spacer modifiers={[height(12)]} />
          <Row horizontalAlignment="start" verticalAlignment="center">
            <Text
              color={theme.sage}
              style={{ fontSize: 16, fontWeight: '700', textAlign: 'left' }}
              modifiers={[width(42)]}
            >
              {ninetyDayProgress + '٪'}
            </Text>
            <Text
              color={theme.muted}
              style={{ fontSize: 11.5, fontWeight: '700', textAlign: 'right' }}
              modifiers={[width(82)]}
            >
              90 يوم
            </Text>
          </Row>
          <Spacer modifiers={[height(4)]} />
          <Box
            modifiers={[
              width(124),
              height(4),
              background(theme.hairline),
              cornerRadius(2),
            ]}
          >
            {ninetyBarWidth > 0 ? (
              <Box
                modifiers={[
                  width(ninetyBarWidth),
                  height(4),
                  background(theme.sage),
                  cornerRadius(2),
                ]}
              />
            ) : null}
          </Box>
        </Column>
        <Spacer modifiers={[width(20)]} />
        <Column horizontalAlignment="center" verticalAlignment="center">
          {ringUri ? (
            <Image
              source={{ uri: ringUri }}
              contentScale="fit"
              modifiers={[size(104, 104)]}
            />
          ) : (
            <Box contentAlignment="center" modifiers={[size(104, 104)]}>
              <Text
                color={theme.accent}
                style={{ fontSize: 28, fontWeight: '700' }}
              >
                {dailyProgress + '٪'}
              </Text>
            </Box>
          )}
          <Spacer modifiers={[height(2)]} />
          <Row horizontalAlignment="center" verticalAlignment="center">
            <Text
              color={theme.accent}
              style={{ fontSize: 12.5, fontWeight: '700' }}
            >
              {props.dailyCompleted + '/' + props.dailyGoal}
            </Text>
            <Text
              color={theme.muted}
              style={{ fontSize: 10.5, fontWeight: '700' }}
              modifiers={[padding(4, 0, 0, 0)]}
            >
              ورد اليوم
            </Text>
          </Row>
        </Column>
      </Row>
    </Column>
  );
};

export default createWidget('DailyWirdWidget', DailyWirdWidget, INITIAL_PROPS);
