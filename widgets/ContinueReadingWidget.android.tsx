import { Box, Column, Image, Spacer, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  height,
  openURL,
  padding,
  paddingAll,
  size,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import { INITIAL_ARTWORK, INITIAL_PALETTE } from './initialProps';
import type { ContinueReadingWidgetProps } from './types';

const INITIAL_PROPS: ContinueReadingWidgetProps = {
  page: 1,
  surahName: 'سورة الفاتحة',
  surahNumber: 1,
  pageBadgeLightUri: '',
  pageBadgeDarkUri: '',
  deepLink: 'myapp:///',
  palette: INITIAL_PALETTE,
  artwork: INITIAL_ARTWORK,
};

const ContinueReadingWidget = (
  props: ContinueReadingWidgetProps,
  environment: WidgetEnvironment,
) => {
  'widget';
  const isDark = environment?.colorScheme === 'dark';
  const theme = isDark ? props.palette.dark : props.palette.light;
  const glyphUri = isDark
    ? props.artwork.surahGlyphDarkUri
    : props.artwork.surahGlyphLightUri;
  const badgeUri = isDark ? props.pageBadgeDarkUri : props.pageBadgeLightUri;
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
      {glyphUri ? (
        <Image
          source={{ uri: glyphUri }}
          contentScale="fit"
          modifiers={[size(76, 43)]}
        />
      ) : (
        <Text
          color={theme.accent}
          maxLines={1}
          style={{ fontSize: 10.5, fontWeight: '700', textAlign: 'center' }}
        >
          {props.surahName}
        </Text>
      )}
      <Spacer modifiers={[height(4)]} />
      {badgeUri ? (
        <Image
          source={{ uri: badgeUri }}
          contentScale="fit"
          modifiers={[size(68, 68)]}
        />
      ) : (
        <Box
          contentAlignment="center"
          modifiers={[size(60, 60), background(theme.panel), cornerRadius(30)]}
        >
          <Text
            color={theme.onPanel}
            style={{ fontSize: 30, fontWeight: '700' }}
          >
            {props.page}
          </Text>
        </Box>
      )}
      <Spacer modifiers={[height(6)]} />
      <Box
        contentAlignment="center"
        modifiers={[
          background(theme.soft),
          cornerRadius(12),
          padding(12, 4, 12, 4),
        ]}
      >
        <Text
          color={theme.accent}
          style={{ fontSize: 10, fontWeight: '700', textAlign: 'center' }}
        >
          متابعة القراءة
        </Text>
      </Box>
    </Column>
  );
};

export default createWidget(
  'ContinueReadingWidget',
  ContinueReadingWidget,
  INITIAL_PROPS,
);
