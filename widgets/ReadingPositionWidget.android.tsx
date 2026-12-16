import { Column, Image, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  openURL,
  padding,
  paddingAll,
  size,
  width,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { WidgetPalette } from '@/utils/widgetSnapshot';

import type { ReadingPositionWidgetProps, WidgetArtwork } from './types';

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

const INITIAL_PROPS: ReadingPositionWidgetProps = {
  page: 1,
  surahName: 'سورة الفاتحة',
  surahNumber: 1,
  hizb: 1,
  juz: 1,
  riwayaLabel: 'حفص',
  deepLink: 'myapp:///',
  palette: INITIAL_PALETTE,
  artwork: INITIAL_ARTWORK,
};

const ReadingPositionWidget = (
  props: ReadingPositionWidgetProps,
  environment: WidgetEnvironment,
) => {
  'widget';
  const isDark = environment?.colorScheme === 'dark';
  const theme = isDark ? props.palette.dark : props.palette.light;
  const glyphUri = isDark
    ? props.artwork.surahGlyphDarkUri
    : props.artwork.surahGlyphLightUri;
  return (
    <Column
      horizontalAlignment="end"
      verticalAlignment="center"
      modifiers={[
        fillMaxSize(),
        background(theme.background),
        cornerRadius(28),
        paddingAll(16),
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
          style={{ fontSize: 12, fontWeight: '600' }}
          modifiers={[padding(0, 0, 8, 0)]}
        >
          موضع القراءة
        </Text>
        {props.artwork.bookBookmarkUri ? (
          <Image
            source={{ uri: props.artwork.bookBookmarkUri }}
            contentScale="fit"
            modifiers={[size(18, 18)]}
          />
        ) : null}
      </Row>
      <Row
        horizontalAlignment="center"
        verticalAlignment="center"
        modifiers={[fillMaxWidth(), padding(0, 8, 0, 0)]}
      >
        <Text color={theme.accent} style={{ fontSize: 50, fontWeight: '700' }}>
          {props.page}
        </Text>
        <Spacer modifiers={[width(64)]} />
        <Column horizontalAlignment="end" verticalAlignment="center">
          {glyphUri ? (
            <Image
              source={{ uri: glyphUri }}
              contentScale="fit"
              modifiers={[size(86, 44)]}
            />
          ) : null}
          <Text
            color={theme.accent}
            style={{ fontSize: 19, fontWeight: '700', textAlign: 'right' }}
            modifiers={[padding(0, 4, 0, 0)]}
          >
            {props.surahName}
          </Text>
          <Text
            color={theme.muted}
            style={{ fontSize: 11.5, fontWeight: '500', textAlign: 'right' }}
            modifiers={[padding(0, 2, 0, 0)]}
          >
            {'الحزب ' + props.hizb + '  ·  الجزء ' + props.juz}
          </Text>
        </Column>
      </Row>
    </Column>
  );
};

export default createWidget(
  'ReadingPositionWidget',
  ReadingPositionWidget,
  INITIAL_PROPS,
);
