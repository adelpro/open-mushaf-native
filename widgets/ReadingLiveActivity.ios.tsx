import {
  HStack,
  Image,
  ProgressView,
  Spacer,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import {
  font,
  foregroundStyle,
  frame,
  padding,
  progressViewStyle,
  resizable,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity, type LiveActivityEnvironment } from 'expo-widgets';

import type { LiveReadingProps } from './types';

const ReadingLiveActivity = (
  props: LiveReadingProps,
  environment: LiveActivityEnvironment,
) => {
  'widget';
  const theme =
    environment?.colorScheme === 'dark'
      ? props.palette.dark
      : props.palette.light;
  const fraction = Math.max(0, Math.min(1, props.dailyProgress / 100));
  const iconUri =
    environment?.colorScheme === 'dark'
      ? props.artwork.appIconDarkUri
      : props.artwork.appIconLightUri;
  const icon = iconUri ? (
    <Image
      uiImage={iconUri}
      modifiers={[resizable(), frame({ width: 18, height: 18 })]}
    />
  ) : (
    <Image systemName="book.fill" size={14} color={theme.accent} />
  );
  const glyphUri =
    environment?.colorScheme === 'dark'
      ? props.artwork.surahGlyphDarkUri
      : props.artwork.surahGlyphLightUri;
  return {
    banner: (
      <VStack
        alignment="trailing"
        spacing={4}
        modifiers={[padding({ all: 16 })]}
      >
        <HStack spacing={6} modifiers={[frame({ maxWidth: Infinity })]}>
          <Text
            modifiers={[
              font({ size: 12, weight: 'semibold' }),
              foregroundStyle(theme.secondary),
            ]}
          >
            {props.riwayaLabel}
          </Text>
          <Spacer />
          <Text
            modifiers={[
              font({ size: 13, weight: 'semibold' }),
              foregroundStyle(theme.accent),
            ]}
          >
            المصحف المفتوح
          </Text>
          {icon}
        </HStack>
        <HStack
          spacing={8}
          modifiers={[frame({ maxWidth: Infinity, alignment: 'trailing' })]}
        >
          <Text
            modifiers={[
              font({ size: 18, weight: 'bold' }),
              foregroundStyle(theme.accent),
            ]}
          >
            {props.surahName}
          </Text>
          {glyphUri ? (
            <Image
              uiImage={glyphUri}
              modifiers={[resizable(), frame({ width: 28, height: 28 })]}
            />
          ) : null}
        </HStack>
        <Text
          modifiers={[
            font({ size: 13, weight: 'medium' }),
            foregroundStyle(theme.text),
          ]}
        >
          {`صفحة ${props.page} • الحزب ${props.hizb} • الجزء ${props.juz}`}
        </Text>
        <ProgressView
          value={fraction}
          modifiers={[
            progressViewStyle('linear'),
            tint(theme.accent),
            frame({ maxWidth: Infinity }),
          ]}
        />
        <Text modifiers={[font({ size: 12 }), foregroundStyle(theme.text)]}>
          {`الورد: ${props.dailyCompleted} من ${props.dailyGoal} حزب (${props.dailyProgress}٪)`}
        </Text>
      </VStack>
    ),
    compactLeading: icon,
    compactTrailing: (
      <Text modifiers={[font({ size: 14, weight: 'bold' })]}>
        {`${props.page}`}
      </Text>
    ),
    minimal: <Image systemName="book.fill" size={16} color={theme.accent} />,
    expandedLeading: (
      <Image systemName="book.fill" size={20} color={theme.accent} />
    ),
    expandedTrailing: (
      <VStack alignment="trailing" spacing={0}>
        <Text modifiers={[font({ size: 15, weight: 'bold' })]}>
          {props.surahName}
        </Text>
        <Text modifiers={[font({ size: 11 })]}>{`صفحة ${props.page}`}</Text>
      </VStack>
    ),
    expandedBottom: (
      <Text modifiers={[font({ size: 12 })]}>
        {`الورد: ${props.dailyCompleted} من ${props.dailyGoal} حزب`}
      </Text>
    ),
  };
};

export default createLiveActivity<LiveReadingProps>(
  'ReadingLiveActivity',
  ReadingLiveActivity,
);
