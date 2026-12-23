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
  fillMaxWidth,
  height,
  padding,
  size,
  width,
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
  const isDark = environment?.colorScheme === 'dark';
  const theme = isDark ? props.palette.dark : props.palette.light;
  const isRtl = Boolean(props.isSystemRtl);
  const progress = Number.isFinite(props.dailyProgress)
    ? Math.max(0, Math.min(100, Math.round(props.dailyProgress)))
    : 0;
  const ringUri = isDark ? props.wirdRingDarkUri : props.wirdRingLightUri;
  const wirdCount = `${props.dailyCompleted}/${props.dailyGoal}`;
  const meta = `صفحة ${props.page} • الحزب ${props.hizb}`;

  // Android RemoteViews mirrors Start/End and Row child order in RTL system
  // locales, so flip alignment, child order, and reserved padding to keep the
  // daily wird + ring on the physical left and surah/page/hizb on the right.
  const leftBoxAlignment = isRtl ? 'centerEnd' : 'centerStart';
  const rightBoxAlignment = isRtl ? 'centerStart' : 'centerEnd';
  const rightColumnAlignment = isRtl ? 'start' : 'end';
  const collapsedRightPadding = isRtl
    ? padding(0, 0, 104, 0)
    : padding(104, 0, 0, 0);
  const expandedRightPadding = isRtl
    ? padding(0, 0, 132, 0)
    : padding(132, 0, 0, 0);

  const collapsedRing = ringUri ? (
    <Image
      source={{ uri: ringUri }}
      contentScale="fit"
      modifiers={[size(40, 40)]}
    />
  ) : (
    <Box
      contentAlignment="center"
      modifiers={[size(40, 40), background(theme.soft), cornerRadius(20)]}
    >
      <Text
        color={theme.accent}
        style={{ fontSize: 11, fontWeight: '700', textAlign: 'center' }}
      >
        {`\u2066${progress}%\u2069`}
      </Text>
    </Box>
  );

  const collapsedWirdText = (
    <Column horizontalAlignment="center" verticalAlignment="center">
      <Text
        color={theme.text}
        maxLines={1}
        style={{ fontSize: 10, fontWeight: '700', textAlign: 'center' }}
      >
        الورد اليومي
      </Text>
      <Text
        color={theme.muted}
        maxLines={1}
        style={{ fontSize: 10, fontWeight: '400', textAlign: 'center' }}
      >
        {`\u2066${wirdCount}\u2069`}
      </Text>
    </Column>
  );

  const expandedRing = ringUri ? (
    <Image
      source={{ uri: ringUri }}
      contentScale="fit"
      modifiers={[size(54, 54)]}
    />
  ) : (
    <Box
      contentAlignment="center"
      modifiers={[size(54, 54), background(theme.soft), cornerRadius(27)]}
    >
      <Text
        color={theme.accent}
        style={{ fontSize: 14, fontWeight: '700', textAlign: 'center' }}
      >
        {`\u2066${progress}%\u2069`}
      </Text>
    </Box>
  );

  const expandedWirdText = (
    <Column horizontalAlignment="center" verticalAlignment="center">
      <Text
        color={theme.text}
        maxLines={1}
        style={{ fontSize: 12, fontWeight: '700', textAlign: 'center' }}
      >
        الورد اليومي
      </Text>
      <Text
        color={theme.muted}
        maxLines={1}
        style={{ fontSize: 11.5, fontWeight: '400', textAlign: 'center' }}
      >
        {`\u2066${wirdCount}\u2069`}
      </Text>
    </Column>
  );

  return {
    collapsed: (
      <Box
        contentAlignment="center"
        modifiers={[fillMaxWidth(), padding(2, 2, 2, 2)]}
      >
        <Box contentAlignment={leftBoxAlignment} modifiers={[fillMaxWidth()]}>
          <Row verticalAlignment="center">
            {isRtl ? collapsedWirdText : collapsedRing}
            <Spacer modifiers={[width(6)]} />
            {isRtl ? collapsedRing : collapsedWirdText}
          </Row>
        </Box>
        <Box
          contentAlignment={rightBoxAlignment}
          modifiers={[fillMaxWidth(), collapsedRightPadding]}
        >
          <Column
            horizontalAlignment={rightColumnAlignment}
            verticalAlignment="center"
            modifiers={[fillMaxWidth()]}
          >
            <Text
              color={theme.accent}
              maxLines={1}
              style={{ fontSize: 13, fontWeight: '700', textAlign: 'right' }}
              modifiers={[fillMaxWidth()]}
            >
              {props.surahName}
            </Text>
            <Text
              color={theme.text}
              maxLines={1}
              style={{ fontSize: 10.5, fontWeight: '400', textAlign: 'right' }}
              modifiers={[fillMaxWidth()]}
            >
              {meta}
            </Text>
          </Column>
        </Box>
      </Box>
    ),
    expanded: (
      <Column modifiers={[fillMaxWidth(), padding(4, 6, 4, 8)]}>
        <Box contentAlignment="center" modifiers={[fillMaxWidth()]}>
          <Box contentAlignment={leftBoxAlignment} modifiers={[fillMaxWidth()]}>
            <Row verticalAlignment="center">
              {isRtl ? expandedWirdText : expandedRing}
              <Spacer modifiers={[width(8)]} />
              {isRtl ? expandedRing : expandedWirdText}
            </Row>
          </Box>
          <Box
            contentAlignment={rightBoxAlignment}
            modifiers={[fillMaxWidth(), expandedRightPadding]}
          >
            <Column
              horizontalAlignment={rightColumnAlignment}
              verticalAlignment="center"
              modifiers={[fillMaxWidth()]}
            >
              <Text
                color={theme.accent}
                maxLines={1}
                style={{ fontSize: 17, fontWeight: '700', textAlign: 'right' }}
                modifiers={[fillMaxWidth()]}
              >
                {props.surahName}
              </Text>
              <Text
                color={theme.muted}
                maxLines={1}
                style={{ fontSize: 12, fontWeight: '400', textAlign: 'right' }}
                modifiers={[fillMaxWidth(), padding(0, 2, 0, 0)]}
              >
                {meta}
              </Text>
            </Column>
          </Box>
        </Box>
        <Spacer modifiers={[height(8)]} />
        <Text
          color={theme.goldText}
          maxLines={1}
          style={{ fontSize: 10.5, fontWeight: '400', textAlign: 'center' }}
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
