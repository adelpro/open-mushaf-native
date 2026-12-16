import {
  Column,
  LinearProgressIndicator,
  Spacer,
  Text,
} from '@expo/ui/jetpack-compose';
import {
  fillMaxWidth,
  height,
  padding,
} from '@expo/ui/jetpack-compose/modifiers';
import {
  createCustomNotification,
  type CustomNotificationEnvironment,
} from 'expo-widgets';

import type { LiveReadingProps } from './types';

const ReadingNotification = (
  props: LiveReadingProps,
  environment: CustomNotificationEnvironment,
) => {
  'widget';
  const theme =
    environment?.colorScheme === 'dark'
      ? props.palette.dark
      : props.palette.light;
  const progress = Number.isFinite(props.dailyProgress)
    ? Math.max(0, Math.min(100, Math.round(props.dailyProgress)))
    : 0;
  const progressRatio = progress / 100;
  const meta = `صفحة ${props.page} • الحزب ${props.hizb} • الجزء ${props.juz}`;
  const wirdCount = `${props.dailyCompleted}/${props.dailyGoal}`;
  const wird = `الورد اليومي \u2066${wirdCount}\u2069 • \u2066${progress}%\u2069`;

  return {
    collapsed: (
      <Column modifiers={[fillMaxWidth(), padding(2, 4, 2, 2)]}>
        <Text
          color={theme.accent}
          maxLines={1}
          style={{ fontSize: 13, fontWeight: '700', textAlign: 'right' }}
          modifiers={[fillMaxWidth()]}
        >
          {props.surahName + '  •  \u2066' + progress + '%\u2069'}
        </Text>
        <Text
          color={theme.text}
          maxLines={1}
          style={{ fontSize: 10.5, fontWeight: '400', textAlign: 'right' }}
          modifiers={[fillMaxWidth()]}
        >
          {`صفحة ${props.page} • الحزب ${props.hizb} • الورد \u2066${wirdCount}\u2069`}
        </Text>
      </Column>
    ),
    expanded: (
      <Column modifiers={[fillMaxWidth(), padding(4, 6, 4, 10)]}>
        <Text
          color={theme.accent}
          maxLines={1}
          style={{ fontSize: 18, fontWeight: '700', textAlign: 'right' }}
          modifiers={[fillMaxWidth()]}
        >
          {props.surahName}
        </Text>
        <Text
          color={theme.muted}
          maxLines={1}
          style={{
            fontSize: 12,
            fontWeight: '400',
            textAlign: 'right',
          }}
          modifiers={[fillMaxWidth(), padding(0, 2, 0, 0)]}
        >
          {meta}
        </Text>
        <Spacer modifiers={[height(10)]} />
        <Text
          color={theme.text}
          maxLines={1}
          style={{ fontSize: 12.5, fontWeight: '700', textAlign: 'right' }}
          modifiers={[fillMaxWidth()]}
        >
          {wird}
        </Text>
        <Spacer modifiers={[height(6)]} />
        <LinearProgressIndicator
          progress={progressRatio}
          color={theme.accent}
          trackColor={theme.hairline}
          modifiers={[fillMaxWidth(), height(7)]}
        />
        <Spacer modifiers={[height(10)]} />
        <Text
          color={theme.goldText}
          maxLines={1}
          style={{ fontSize: 10.5, fontWeight: '400', textAlign: 'right' }}
          modifiers={[fillMaxWidth()]}
        >
          اضغط للعودة إلى المصحف
        </Text>
      </Column>
    ),
  };
};

export default createCustomNotification<LiveReadingProps>(
  'ReadingNotification',
  ReadingNotification,
);
