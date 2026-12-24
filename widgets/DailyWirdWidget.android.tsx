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
  fillMaxSize,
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
  todayLabel: 'Ø£Ù†Ø¬Ø²Øª: 0 Ø£Ø­Ø²Ø§Ø¨',
  goalLabel: 'Ø§Ù„Ù‡Ø¯Ù: Ø­Ø²Ø¨ ÙˆØ§Ø­Ø¯',
  weekLabel: '0 Ø£ÙŠØ§Ù… Ù‡Ø°Ø§ Ø§Ù„Ø£Ø³Ø¨ÙˆØ¹',
  ringLightUri: '',
  ringDarkUri: '',
  deepLink: 'myapp:///tracker',
  palette: INITIAL_PALETTE,
  artwork: INITIAL_ARTWORK,
};

// Widget functions are serialized and run in an isolated runtime: every
// helper/constant must live inside the function body. Glance also caps
// Row/Column at 10 children, so the 7 week dots are spaced with per-dot
// padding instead of Spacer siblings.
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
      : [false, false, false, false, false, false, false];
  const weekFraction = Math.max(
    0,
    Math.min(1, (props.weekCompletedDays || 0) / 7),
  );
  const dailyPercent = Number.isFinite(props.dailyProgress)
    ? Math.max(0, Math.min(100, Math.round(props.dailyProgress)))
    : 0;
  return (
    // Two full-size overlay boxes pin each group to a layout-direction-aware
    // edge: Glance resolves start/end against the device's text direction, so
    // in RTL the week summary sits on the right and the daily ring on the
    // left, and the whole layout mirrors automatically in LTR.
    <Box
      contentAlignment="center"
      modifiers={[
        fillMaxSize(),
        background(theme.background),
        cornerRadius(28),
        paddingAll(8),
        openURL(props.deepLink),
      ]}
    >
      <Box contentAlignment="centerStart" modifiers={[fillMaxSize()]}>
        <Column
          horizontalAlignment="center"
          verticalAlignment="center"
          modifiers={[width(150), padding(12, 0, 12, 0)]}
        >
          <Text
            color={theme.text}
            maxLines={1}
            style={{ fontSize: 12, fontWeight: '700', textAlign: 'center' }}
            modifiers={[width(126), padding(0, 4, 0, 4)]}
          >
            Ù‡Ø°Ø§ Ø§Ù„Ø£Ø³Ø¨ÙˆØ¹
          </Text>
          <Spacer modifiers={[height(8)]} />
          <Row horizontalAlignment="center" verticalAlignment="center">
            {weekDays.map((read, index) => (
              <Box
                key={index}
                contentAlignment="center"
                modifiers={[padding(3, 0, 3, 0)]}
              >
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
              </Box>
            ))}
          </Row>
          <Spacer modifiers={[height(8)]} />
          <Text
            color={theme.accent}
            maxLines={1}
            style={{ fontSize: 10.5, fontWeight: '700', textAlign: 'center' }}
            modifiers={[width(126)]}
          >
            {props.weekLabel}
          </Text>
          <Spacer modifiers={[height(4)]} />
          <LinearProgressIndicator
            progress={weekFraction}
            color={theme.accent}
            trackColor={theme.weekTrack}
            modifiers={[width(120), height(6)]}
          />
        </Column>
      </Box>
      <Box contentAlignment="centerEnd" modifiers={[fillMaxSize()]}>
        <Column
          horizontalAlignment="center"
          verticalAlignment="center"
          modifiers={[width(100)]}
        >
          <Row horizontalAlignment="center" verticalAlignment="center">
            <Text
              color={theme.text}
              maxLines={1}
              style={{ fontSize: 10.5, fontWeight: '700', textAlign: 'right' }}
            >
              Ø§Ù„ÙˆØ±Ø¯ Ø§Ù„ÙŠÙˆÙ…ÙŠ
            </Text>
            <Spacer modifiers={[width(4)]} />
            {dropUri ? (
              <Image
                source={{ uri: dropUri }}
                contentScale="fit"
                tint={theme.accent}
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
                color={theme.accent}
                style={{ fontSize: 20, fontWeight: '700' }}
              >
                {dailyPercent + '%'}
              </Text>
            </Box>
          )}
          <Spacer modifiers={[height(4)]} />
          <Text
            color={theme.text}
            maxLines={1}
            style={{ fontSize: 9.5, fontWeight: '700', textAlign: 'center' }}
            modifiers={[width(100)]}
          >
            {props.todayLabel}
          </Text>
          <Spacer modifiers={[height(2)]} />
          <Text
            color={theme.muted}
            maxLines={1}
            style={{ fontSize: 8.5, fontWeight: '500', textAlign: 'center' }}
            modifiers={[width(100)]}
          >
            {props.goalLabel}
          </Text>
        </Column>
      </Box>
    </Box>
  );
};

export default createWidget('DailyWirdWidget', DailyWirdWidget, INITIAL_PROPS);
