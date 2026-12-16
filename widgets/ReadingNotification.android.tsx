import { Column, Row, Text } from '@expo/ui/jetpack-compose';
import {
  fillMaxWidth,
  padding,
  paddingAll,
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
  return {
    collapsed: (
      <Row
        horizontalArrangement="spaceBetween"
        verticalAlignment="center"
        modifiers={[fillMaxWidth(), paddingAll(8)]}
      >
        <Column horizontalAlignment="end" modifiers={[padding(0, 0, 8, 0)]}>
          <Text
            color={theme.accent}
            style={{ fontSize: 14, fontWeight: '700', textAlign: 'right' }}
          >
            {props.surahName}
          </Text>
          <Text color={theme.text} style={{ fontSize: 12, textAlign: 'right' }}>
            {'صفحة ' +
              props.page +
              ' • الحزب ' +
              props.hizb +
              ' • الورد ' +
              props.dailyCompleted +
              '/' +
              props.dailyGoal}
          </Text>
        </Column>
        <Text color={theme.accent} style={{ fontSize: 16, fontWeight: '700' }}>
          {props.dailyProgress + '٪'}
        </Text>
      </Row>
    ),
  };
};

export default createCustomNotification<LiveReadingProps>(
  'ReadingNotification',
  ReadingNotification,
);
