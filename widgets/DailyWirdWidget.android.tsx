import { Fragment } from 'react';

import {
  Box,
  Column,
  Image,
  LinearProgressIndicator,
  Row,
  Spacer,
  Text,
} from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxHeight,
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

import { INITIAL_ARTWORK, INITIAL_PALETTE } from './initialProps';
import type { DailyWirdWidgetProps } from './types';

const INITIAL_PROPS: DailyWirdWidgetProps = {
  dailyGoal: 1,
  dailyCompleted: 0,
  dailyProgress: 0,
  weekDays: [false, false, false, false, false, false, false],
  weekCompletedDays: 0,
  todayLabel: 'أنجزت: 0 أحزاب',
  goalLabel: 'الهدف: حزب واحد',
  weekLabel: '0 أيام هذا الأسبوع',
  ringLightUri: '',
  ringDarkUri: '',
  deepLink: 'myapp:///tracker',
  palette: INITIAL_PALETTE,
  artwork: INITIAL_ARTWORK,
};

const EMPTY_WEEK = [false, false, false, false, false, false, false];

const DailyWirdWidget = (
  props: DailyWirdWidgetProps,
  environment: WidgetEnvironment,
) => {
  'widget';
  const isDark = environment?.colorScheme === 'dark';
  const theme = isDark ? props.palette.dark : props.palette.light;
  const ringUri = isDark ? props.ringDarkUri : props.ringLightUri;
  const dropUri = props.artwork.dropUri;
  const weekDays =
    Array.isArray(props.weekDays) && props.weekDays.length === 7
      ? props.weekDays
      : EMPTY_WEEK;
  const weekFraction = Math.max(
    0,
    Math.min(1, (props.weekCompletedDays || 0) / 7),
  );
  const dailyPercent = Number.isFinite(props.dailyProgress)
    ? Math.max(0, Math.min(100, Math.round(props.dailyProgress)))
    : 0;
  return (
    <Row
      horizontalAlignment="center"
      verticalAlignment="center"
      modifiers={[
        fillMaxSize(),
        background(theme.background),
        cornerRadius(28),
        paddingAll(8),
        openURL(props.deepLink),
      ]}
    >
      <Column
        horizontalAlignment="end"
        verticalAlignment="center"
        modifiers={[width(118), padding(4, 0, 8, 0)]}
      >
        <Text
          color={theme.text}
          maxLines={1}
          style={{ fontSize: 11.5, fontWeight: '700', textAlign: 'right' }}
          modifiers={[width(110)]}
        >
          هذا الأسبوع
        </Text>
        <Spacer modifiers={[height(10)]} />
        <Row
          horizontalAlignment="center"
          verticalAlignment="center"
          modifiers={[width(118)]}
        >
          {weekDays.map((read, index) => (
            <Fragment key={index}>
              {index > 0 ? <Spacer modifiers={[width(5)]} /> : null}
              {read ? (
                <Box
                  modifiers={[
                    size(12, 12),
                    background(theme.accent),
                    cornerRadius(6),
                  ]}
                />
              ) : (
                <Box
                  contentAlignment="center"
                  modifiers={[
                    size(12, 12),
                    background(theme.weekEmptyStroke),
                    cornerRadius(6),
                  ]}
                >
                  <Box
                    modifiers={[
                      size(8, 8),
                      background(theme.background),
                      cornerRadius(4),
                    ]}
                  />
                </Box>
              )}
            </Fragment>
          ))}
        </Row>
        <Spacer modifiers={[height(8)]} />
        <Text
          color={theme.accent}
          maxLines={1}
          style={{ fontSize: 10.5, fontWeight: '700', textAlign: 'center' }}
          modifiers={[width(118)]}
        >
          {props.weekLabel}
        </Text>
        <Spacer modifiers={[height(4)]} />
        <LinearProgressIndicator
          progress={weekFraction}
          color={theme.accent}
          trackColor={theme.weekTrack}
          modifiers={[width(112), height(6)]}
        />
      </Column>
      <Spacer modifiers={[width(8)]} />
      <Column
        horizontalAlignment="center"
        verticalAlignment="center"
        modifiers={[
          width(104),
          fillMaxHeight(),
          background(theme.panel),
          cornerRadius(24),
          padding(8, 8, 8, 8),
        ]}
      >
        <Row
          horizontalAlignment="end"
          verticalAlignment="center"
          modifiers={[fillMaxWidth()]}
        >
          <Text
            color={theme.onPanel}
            maxLines={1}
            style={{ fontSize: 10.5, fontWeight: '700', textAlign: 'right' }}
          >
            الورد اليومي
          </Text>
          <Spacer modifiers={[width(4)]} />
          {dropUri ? (
            <Image
              source={{ uri: dropUri }}
              contentScale="fit"
              tint={theme.arc}
              modifiers={[size(12, 12)]}
            />
          ) : null}
        </Row>
        <Spacer modifiers={[height(6)]} />
        {ringUri ? (
          <Image
            source={{ uri: ringUri }}
            contentScale="fit"
            modifiers={[size(72, 72)]}
          />
        ) : (
          <Box contentAlignment="center" modifiers={[size(72, 72)]}>
            <Text
              color={theme.onPanel}
              style={{ fontSize: 20, fontWeight: '700' }}
            >
              {dailyPercent + '%'}
            </Text>
          </Box>
        )}
        <Spacer modifiers={[height(4)]} />
        <Text
          color={theme.onPanel}
          maxLines={1}
          style={{ fontSize: 9.5, fontWeight: '700', textAlign: 'center' }}
          modifiers={[width(88)]}
        >
          {props.todayLabel}
        </Text>
        <Spacer modifiers={[height(2)]} />
        <Text
          color={theme.onPanelMuted}
          maxLines={1}
          style={{ fontSize: 8.5, fontWeight: '500', textAlign: 'center' }}
          modifiers={[width(88)]}
        >
          {props.goalLabel}
        </Text>
      </Column>
    </Row>
  );
};

export default createWidget('DailyWirdWidget', DailyWirdWidget, INITIAL_PROPS);
