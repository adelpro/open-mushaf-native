import {
  Circle,
  HStack,
  Image,
  ProgressView,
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
  padding,
  progressViewStyle,
  resizable,
  shapes,
  tint,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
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
    <HStack
      spacing={0}
      modifiers={[
        containerBackground(theme.background, 'widget'),
        padding({ all: 8 }),
        frame({ maxWidth: Infinity, maxHeight: Infinity }),
        widgetURL(props.deepLink),
      ]}
    >
      <VStack
        alignment="trailing"
        spacing={0}
        modifiers={[
          padding({ horizontal: 12, vertical: 10 }),
          frame({ maxWidth: Infinity, maxHeight: Infinity }),
        ]}
      >
        <Text
          modifiers={[
            font({ size: 11.5, weight: 'bold' }),
            foregroundStyle(theme.text),
          ]}
        >
          هذا الأسبوع
        </Text>
        <Spacer />
        <HStack
          spacing={7}
          alignment="center"
          modifiers={[frame({ maxWidth: Infinity, alignment: 'center' })]}
        >
          {weekDays.map((read, index) =>
            read ? (
              <Circle
                key={index}
                modifiers={[
                  frame({ width: 12, height: 12 }),
                  foregroundStyle(theme.accent),
                ]}
              />
            ) : (
              <ZStack
                key={index}
                modifiers={[frame({ width: 12, height: 12 })]}
              >
                <Circle
                  modifiers={[
                    frame({ width: 12, height: 12 }),
                    foregroundStyle(theme.weekEmptyStroke),
                  ]}
                />
                <Circle
                  modifiers={[
                    frame({ width: 7, height: 7 }),
                    foregroundStyle(theme.background),
                  ]}
                />
              </ZStack>
            ),
          )}
        </HStack>
        <Spacer />
        <Text
          modifiers={[
            font({ size: 11, weight: 'bold' }),
            foregroundStyle(theme.accent),
            frame({ maxWidth: Infinity, alignment: 'center' }),
          ]}
        >
          {props.weekLabel}
        </Text>
        <Spacer />
        <ProgressView
          value={weekFraction}
          modifiers={[
            progressViewStyle('linear'),
            tint(theme.accent),
            frame({ maxWidth: Infinity }),
          ]}
        />
      </VStack>
      <VStack
        alignment="center"
        spacing={3}
        modifiers={[
          padding({ all: 10 }),
          frame({ width: 138 }),
          frame({ maxHeight: Infinity, alignment: 'center' }),
          background(
            theme.panel,
            shapes.roundedRectangle({ cornerRadius: 24 }),
          ),
        ]}
      >
        <HStack
          spacing={4}
          modifiers={[frame({ maxWidth: Infinity, alignment: 'trailing' })]}
        >
          <Text
            modifiers={[
              font({ size: 10.5, weight: 'bold' }),
              foregroundStyle(theme.onPanel),
            ]}
          >
            الورد اليومي
          </Text>
          <Image
            systemName="drop.fill"
            size={11}
            color={theme.arc}
            modifiers={[]}
          />
        </HStack>
        {ringUri ? (
          <Image
            uiImage={ringUri}
            modifiers={[resizable(), frame({ width: 72, height: 72 })]}
          />
        ) : (
          <Text
            modifiers={[
              font({ size: 20, weight: 'bold' }),
              foregroundStyle(theme.onPanel),
              padding({ all: 22 }),
            ]}
          >
            {`${dailyPercent}%`}
          </Text>
        )}
        <Text
          modifiers={[
            font({ size: 9.5, weight: 'bold' }),
            foregroundStyle(theme.onPanel),
          ]}
        >
          {props.todayLabel}
        </Text>
        <Text
          modifiers={[
            font({ size: 8.5, weight: 'medium' }),
            foregroundStyle(theme.onPanelMuted),
          ]}
        >
          {props.goalLabel}
        </Text>
      </VStack>
    </HStack>
  );
};

export default createWidget('DailyWirdWidget', DailyWirdWidget, INITIAL_PROPS);
