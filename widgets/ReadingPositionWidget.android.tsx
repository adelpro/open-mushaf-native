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
  fillMaxSize,
  height,
  openURL,
  padding,
  paddingAll,
  size,
  width,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import { INITIAL_ARTWORK, INITIAL_PALETTE } from './initialProps';
import type { ReadingPositionWidgetProps } from './types';

const INITIAL_PROPS: ReadingPositionWidgetProps = {
  page: 1,
  surahName: 'سورة الفاتحة',
  surahNumber: 1,
  hizb: 1,
  juz: 1,
  riwayaLabel: 'حفص عن عاصم',
  riwayaPillLabel: 'رواية حفص',
  hizbLabel: 'الحزب 1',
  juzLabel: 'الجزء 1',
  pageCountLabel: '1 صفحة من 604 صفحات',
  pageRingLightUri: '',
  pageRingDarkUri: '',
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
  const ringUri = isDark ? props.pageRingDarkUri : props.pageRingLightUri;
  const bookmarkUri = props.artwork.bookBookmarkUri;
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
        horizontalAlignment="center"
        verticalAlignment="center"
        modifiers={[width(246)]}
      >
        <Column
          horizontalAlignment="center"
          verticalAlignment="center"
          modifiers={[width(104)]}
        >
          <Box
            contentAlignment="center"
            modifiers={[
              background(theme.soft),
              cornerRadius(11),
              padding(8, 3, 8, 3),
            ]}
          >
            <Text
              color={theme.accent}
              maxLines={1}
              style={{ fontSize: 9.5, fontWeight: '700', textAlign: 'center' }}
            >
              {props.riwayaPillLabel}
            </Text>
          </Box>
          <Spacer modifiers={[height(6)]} />
          <Box
            contentAlignment="center"
            modifiers={[size(96, 96), background(theme.soft), cornerRadius(48)]}
          >
            {ringUri ? (
              <Image
                source={{ uri: ringUri }}
                contentScale="fit"
                modifiers={[size(74, 74)]}
              />
            ) : (
              <Text
                color={theme.accent}
                style={{ fontSize: 28, fontWeight: '700' }}
              >
                {props.page}
              </Text>
            )}
          </Box>
        </Column>
        <Spacer modifiers={[width(8)]} />
        <Column
          horizontalAlignment="end"
          verticalAlignment="center"
          modifiers={[width(134)]}
        >
          <Row horizontalAlignment="end" verticalAlignment="center">
            <Text
              color={theme.accent}
              maxLines={1}
              style={{ fontSize: 11, fontWeight: '700', textAlign: 'right' }}
            >
              موضع القراءة
            </Text>
            <Spacer modifiers={[width(4)]} />
            {bookmarkUri ? (
              <Image
                source={{ uri: bookmarkUri }}
                contentScale="fit"
                tint={theme.accent}
                modifiers={[size(12, 12)]}
              />
            ) : null}
          </Row>
          <Spacer modifiers={[height(4)]} />
          {glyphUri ? (
            <Image
              source={{ uri: glyphUri }}
              contentScale="fit"
              modifiers={[size(124, 70)]}
            />
          ) : (
            <Text
              color={theme.accent}
              maxLines={1}
              style={{ fontSize: 12, fontWeight: '700', textAlign: 'right' }}
              modifiers={[width(134)]}
            >
              {props.surahName}
            </Text>
          )}
          <Spacer modifiers={[height(4)]} />
          <Row horizontalAlignment="end" verticalAlignment="center">
            <Box
              contentAlignment="center"
              modifiers={[
                background(theme.soft),
                cornerRadius(12),
                padding(9, 4, 9, 4),
              ]}
            >
              <Text
                color={theme.accent}
                style={{ fontSize: 9.5, fontWeight: '700' }}
              >
                {props.juzLabel}
              </Text>
            </Box>
            <Spacer modifiers={[width(6)]} />
            <Box
              contentAlignment="center"
              modifiers={[
                background(theme.soft),
                cornerRadius(12),
                padding(9, 4, 9, 4),
              ]}
            >
              <Text
                color={theme.accent}
                style={{ fontSize: 9.5, fontWeight: '700' }}
              >
                {props.hizbLabel}
              </Text>
            </Box>
          </Row>
        </Column>
      </Row>
      <Spacer modifiers={[height(6)]} />
      <Text
        color={theme.text}
        maxLines={1}
        style={{ fontSize: 10, fontWeight: '700', textAlign: 'center' }}
        modifiers={[width(246)]}
      >
        {props.pageCountLabel}
      </Text>
    </Column>
  );
};

export default createWidget(
  'ReadingPositionWidget',
  ReadingPositionWidget,
  INITIAL_PROPS,
);
