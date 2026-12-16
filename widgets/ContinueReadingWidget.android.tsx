import { Box, Column, Image, Row, Text } from '@expo/ui/jetpack-compose';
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
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { WidgetPalette } from '@/utils/widgetSnapshot';

import type { ContinueReadingWidgetProps, WidgetArtwork } from './types';

const INITIAL_PALETTE: WidgetPalette = {
  light: {
    background: '#F9F6EF',
    card: '#FFFFFF',
    accent: '#1E5243',
    secondary: '#C2B280',
    gold: '#B59B63',
    goldText: '#8C7350',
    sage: '#62A49B',
    muted: '#726D60',
    text: '#2B2925',
    hairline: '#E5DFD2',
  },
  dark: {
    background: '#2E2E2E',
    card: '#1E1E1E',
    accent: '#62A49B',
    secondary: '#A0A07E',
    gold: '#A0A07E',
    goldText: '#C3BA97',
    sage: '#7FBDB1',
    muted: '#B9B6AE',
    text: '#EDEDED',
    hairline: '#3F3F3F',
  },
};

const INITIAL_ARTWORK: WidgetArtwork = {
  bookBookmarkUri: '',
  dropUri: '',
  arrowLeftUri: '',
  appIconLightUri: '',
  appIconDarkUri: '',
  surahGlyphLightUri: '',
  surahGlyphDarkUri: '',
};

const INITIAL_PROPS: ContinueReadingWidgetProps = {
  page: 1,
  surahName: 'سورة الفاتحة',
  surahNumber: 1,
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
  const appIconUri = isDark
    ? props.artwork.appIconDarkUri
    : props.artwork.appIconLightUri;
  return (
    <Column
      horizontalAlignment="end"
      verticalAlignment="center"
      modifiers={[
        fillMaxSize(),
        background(theme.background),
        cornerRadius(28),
        paddingAll(14),
        openURL(props.deepLink),
      ]}
    >
      <Row
        horizontalAlignment="end"
        verticalAlignment="center"
        modifiers={[fillMaxWidth()]}
      >
        <Text
          color={theme.accent}
          style={{ fontSize: 10.5, fontWeight: '600' }}
          modifiers={[padding(0, 0, 6, 0)]}
        >
          المصحف المفتوح
        </Text>
        {appIconUri ? (
          <Image
            source={{ uri: appIconUri }}
            contentScale="fit"
            modifiers={[size(20, 20)]}
          />
        ) : null}
      </Row>
      {glyphUri ? (
        <Row
          horizontalAlignment="end"
          modifiers={[fillMaxWidth(), padding(0, 6, 0, 2)]}
        >
          <Image
            source={{ uri: glyphUri }}
            contentScale="fit"
            modifiers={[size(68, 35)]}
          />
        </Row>
      ) : null}
      <Text
        color={theme.accent}
        style={{ fontSize: 49, fontWeight: '700', textAlign: 'right' }}
        modifiers={[fillMaxWidth()]}
      >
        {props.page}
      </Text>
      <Text
        color={theme.text}
        style={{ fontSize: 11.5, fontWeight: '600', textAlign: 'right' }}
        modifiers={[fillMaxWidth(), padding(0, 0, 0, 5)]}
      >
        {props.surahName}
      </Text>
      <Box
        modifiers={[fillMaxWidth(), height(1), background(theme.hairline)]}
      />
      <Row
        horizontalAlignment="end"
        verticalAlignment="center"
        modifiers={[fillMaxWidth(), padding(0, 6, 0, 0)]}
      >
        {props.artwork.arrowLeftUri ? (
          <Image
            source={{ uri: props.artwork.arrowLeftUri }}
            contentScale="fit"
            modifiers={[size(13, 13)]}
          />
        ) : null}
        <Text
          color={theme.goldText}
          style={{ fontSize: 9.5, fontWeight: '600' }}
          modifiers={[padding(6, 0, 0, 0)]}
        >
          متابعة القراءة
        </Text>
      </Row>
    </Column>
  );
};

export default createWidget(
  'ContinueReadingWidget',
  ContinueReadingWidget,
  INITIAL_PROPS,
);
