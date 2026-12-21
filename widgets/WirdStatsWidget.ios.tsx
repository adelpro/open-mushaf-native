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
  padding,
  progressViewStyle,
  shapes,
  tint,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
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
  const month = clampPercent(props.monthProgress);
  const ninety = clampPercent(props.ninetyDayProgress);
  return (
    <VStack
      alignment="trailing"
      spacing={8}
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
            font({ size: 9, weight: 'bold' }),
            foregroundStyle(theme.accent),
            padding({ horizontal: 10, vertical: 4 }),
            background(theme.soft, shapes.capsule()),
          ]}
        >
          {props.periodPillLabel}
        </Text>
        <Spacer />
        <HStack spacing={4} alignment="center">
          <Text
            modifiers={[
              font({ size: 12, weight: 'bold' }),
              foregroundStyle(theme.accent),
            ]}
          >
            إحصاءات الورد
          </Text>
          <Image
            systemName="chart.line.uptrend.xyaxis"
            size={12}
            color={theme.accent}
            modifiers={[]}
          />
        </HStack>
      </HStack>
      <HStack spacing={12} alignment="center">
        <VStack
          alignment="trailing"
          spacing={5}
          modifiers={[
            padding({ all: 12 }),
            frame({ width: 158, height: 110, alignment: 'trailing' }),
            background(
              theme.tileMint,
              shapes.roundedRectangle({ cornerRadius: 20 }),
            ),
          ]}
        >
          <Text
            modifiers={[
              font({ size: 10.5, weight: 'bold' }),
              foregroundStyle(theme.muted),
            ]}
          >
            {props.ninetyLabel}
          </Text>
          <Text
            modifiers={[
              font({ size: 28, weight: 'bold' }),
              foregroundStyle(theme.accent),
            ]}
          >
            {`${Math.round(ninety)}%`}
          </Text>
          <ProgressView
            value={ninety / 100}
            modifiers={[
              progressViewStyle('linear'),
              tint(theme.accent),
              frame({ maxWidth: Infinity }),
            ]}
          />
          <Text
            modifiers={[
              font({ size: 11, weight: 'bold' }),
              foregroundStyle(theme.text),
            ]}
          >
            {props.ninetyDaysLabel}
          </Text>
        </VStack>
        <VStack
          alignment="trailing"
          spacing={5}
          modifiers={[
            padding({ all: 12 }),
            frame({ width: 158, height: 110, alignment: 'trailing' }),
            background(
              theme.tileAmber,
              shapes.roundedRectangle({ cornerRadius: 20 }),
            ),
          ]}
        >
          <Text
            modifiers={[
              font({ size: 10.5, weight: 'bold' }),
              foregroundStyle(theme.muted),
            ]}
          >
            {props.monthLabel}
          </Text>
          <Text
            modifiers={[
              font({ size: 28, weight: 'bold' }),
              foregroundStyle(theme.goldText),
            ]}
          >
            {`${Math.round(month)}%`}
          </Text>
          <ProgressView
            value={month / 100}
            modifiers={[
              progressViewStyle('linear'),
              tint(theme.amberBar),
              frame({ maxWidth: Infinity }),
            ]}
          />
          <Text
            modifiers={[
              font({ size: 11, weight: 'bold' }),
              foregroundStyle(theme.text),
            ]}
          >
            {props.monthDaysLabel}
          </Text>
        </VStack>
      </HStack>
    </VStack>
  );
};

export default createWidget('WirdStatsWidget', WirdStatsWidget, INITIAL_PROPS);
