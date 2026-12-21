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
import type { WirdStatsWidgetProps } from './types';

const INITIAL_PROPS: WirdStatsWidgetProps = {
  monthProgress: 0,
  ninetyDayProgress: 0,
  monthLabel: 'آخر 30 يومًا',
  ninetyLabel: 'آخر 90 يومًا',
  monthDaysLabel: '0 أيام',
  ninetyDaysLabel: '0 أيام',
  periodPillLabel: 'آخر 30 يومًا و90 يومًا',
  deepLink: 'myapp:///tracker',
  palette: INITIAL_PALETTE,
  artwork: INITIAL_ARTWORK,
};

function clampPercent(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
}

const WirdStatsWidget = (
  props: WirdStatsWidgetProps,
  environment: WidgetEnvironment,
) => {
  'widget';
  const isDark = environment?.colorScheme === 'dark';
  const theme = isDark ? props.palette.dark : props.palette.light;
  const iconUri = props.artwork.chartLineUpUri;
  const month = clampPercent(props.monthProgress);
  const ninety = clampPercent(props.ninetyDayProgress);
  return (
    <Column
      horizontalAlignment="center"
      verticalAlignment="center"
      modifiers={[
        fillMaxSize(),
        background(theme.background),
        cornerRadius(28),
        paddingAll(12),
        openURL(props.deepLink),
      ]}
    >
      <Row
        horizontalAlignment="end"
        verticalAlignment="center"
        modifiers={[width(246)]}
      >
        <Box
          contentAlignment="center"
          modifiers={[
            background(theme.soft),
            cornerRadius(10),
            padding(8, 3, 8, 3),
          ]}
        >
          <Text
            color={theme.accent}
            maxLines={1}
            style={{ fontSize: 8.5, fontWeight: '700', textAlign: 'center' }}
          >
            {props.periodPillLabel}
          </Text>
        </Box>
        <Spacer modifiers={[width(6)]} />
        <Row horizontalAlignment="end" verticalAlignment="center">
          <Text
            color={theme.accent}
            maxLines={1}
            style={{ fontSize: 11.5, fontWeight: '700', textAlign: 'right' }}
          >
            إحصاءات الورد
          </Text>
          <Spacer modifiers={[width(4)]} />
          {iconUri ? (
            <Image
              source={{ uri: iconUri }}
              contentScale="fit"
              tint={theme.accent}
              modifiers={[size(13, 13)]}
            />
          ) : null}
        </Row>
      </Row>
      <Spacer modifiers={[height(10)]} />
      <Row
        horizontalAlignment="center"
        verticalAlignment="center"
        modifiers={[width(246)]}
      >
        <Column
          horizontalAlignment="end"
          verticalAlignment="center"
          modifiers={[
            width(119),
            height(106),
            background(theme.tileMint),
            cornerRadius(20),
            paddingAll(12),
          ]}
        >
          <Text
            color={theme.muted}
            maxLines={1}
            style={{ fontSize: 10, fontWeight: '700', textAlign: 'right' }}
            modifiers={[fillMaxWidth()]}
          >
            {props.ninetyLabel}
          </Text>
          <Spacer modifiers={[height(2)]} />
          <Text
            color={theme.accent}
            maxLines={1}
            style={{ fontSize: 26, fontWeight: '700', textAlign: 'right' }}
            modifiers={[fillMaxWidth()]}
          >
            {Math.round(ninety) + '%'}
          </Text>
          <Spacer modifiers={[height(2)]} />
          <LinearProgressIndicator
            progress={ninety / 100}
            color={theme.accent}
            trackColor={theme.mintTrack}
            modifiers={[fillMaxWidth(), height(8)]}
          />
          <Spacer modifiers={[height(4)]} />
          <Text
            color={theme.text}
            maxLines={1}
            style={{ fontSize: 10, fontWeight: '700', textAlign: 'right' }}
            modifiers={[fillMaxWidth()]}
          >
            {props.ninetyDaysLabel}
          </Text>
        </Column>
        <Spacer modifiers={[width(8)]} />
        <Column
          horizontalAlignment="end"
          verticalAlignment="center"
          modifiers={[
            width(119),
            height(106),
            background(theme.tileAmber),
            cornerRadius(20),
            paddingAll(12),
          ]}
        >
          <Text
            color={theme.muted}
            maxLines={1}
            style={{ fontSize: 10, fontWeight: '700', textAlign: 'right' }}
            modifiers={[fillMaxWidth()]}
          >
            {props.monthLabel}
          </Text>
          <Spacer modifiers={[height(2)]} />
          <Text
            color={theme.goldText}
            maxLines={1}
            style={{ fontSize: 26, fontWeight: '700', textAlign: 'right' }}
            modifiers={[fillMaxWidth()]}
          >
            {Math.round(month) + '%'}
          </Text>
          <Spacer modifiers={[height(2)]} />
          <LinearProgressIndicator
            progress={month / 100}
            color={theme.amberBar}
            trackColor={theme.amberTrack}
            modifiers={[fillMaxWidth(), height(8)]}
          />
          <Spacer modifiers={[height(4)]} />
          <Text
            color={theme.text}
            maxLines={1}
            style={{ fontSize: 10, fontWeight: '700', textAlign: 'right' }}
            modifiers={[fillMaxWidth()]}
          >
            {props.monthDaysLabel}
          </Text>
        </Column>
      </Row>
    </Column>
  );
};

export default createWidget('WirdStatsWidget', WirdStatsWidget, INITIAL_PROPS);
