import {
  Box,
  Column,
  Image,
  LinearProgressIndicator,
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
import type { MushafProgressWidgetProps } from './types';

const INITIAL_PROPS: MushafProgressWidgetProps = {
  page: 1,
  totalPages: 604,
  pageProgress: 0.2,
  pageCountLabel: '1 صفحة من 604 صفحات',
  pagesReadLabel: 'أنجزت صفحة واحدة',
  hizb: 1,
  juz: 1,
  hizbLabel: 'الحزب 1 من 60',
  juzLabel: 'الجزء 1 من 30',
  juzProgress: 3,
  hizbProgress: 2,
  riwayaPillLabel: 'رواية حفص',
  ringLightUri: '',
  ringDarkUri: '',
  deepLink: 'myapp:///',
  palette: INITIAL_PALETTE,
  artwork: INITIAL_ARTWORK,
};

function clampPercent(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
}

const MushafProgressWidget = (
  props: MushafProgressWidgetProps,
  environment: WidgetEnvironment,
) => {
  'widget';
  const isDark = environment?.colorScheme === 'dark';
  const theme = isDark ? props.palette.dark : props.palette.light;
  const ringUri = isDark ? props.ringDarkUri : props.ringLightUri;
  const iconUri = props.artwork.bookOpenUri;
  const pageProgress = clampPercent(props.pageProgress);
  const juzProgress = clampPercent(props.juzProgress);
  const hizbProgress = clampPercent(props.hizbProgress);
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
        horizontalAlignment="end"
        verticalAlignment="center"
        modifiers={[width(246)]}
      >
        <Box
          contentAlignment="center"
          modifiers={[
            background(theme.soft),
            cornerRadius(10),
            padding(8, 3, 8, 3),
          ]}
        >
          <Text
            color={theme.accent}
            maxLines={1}
            style={{ fontSize: 9, fontWeight: '700', textAlign: 'center' }}
          >
            {props.riwayaPillLabel}
          </Text>
        </Box>
        <Spacer modifiers={[width(6)]} />
        <Row horizontalAlignment="end" verticalAlignment="center">
          <Text
            color={theme.accent}
            maxLines={1}
            style={{ fontSize: 11.5, fontWeight: '700', textAlign: 'right' }}
          >
            تقدّم المصحف
          </Text>
          <Spacer modifiers={[width(4)]} />
          {iconUri ? (
            <Image
              source={{ uri: iconUri }}
              contentScale="fit"
              tint={theme.accent}
              modifiers={[size(13, 13)]}
            />
          ) : null}
        </Row>
      </Row>
      <Spacer modifiers={[height(8)]} />
      <Row
        horizontalAlignment="center"
        verticalAlignment="center"
        modifiers={[width(246)]}
      >
        <Column
          horizontalAlignment="end"
          verticalAlignment="center"
          modifiers={[width(130)]}
        >
          <Row horizontalAlignment="start" verticalAlignment="center">
            <Text
              color={theme.goldText}
              maxLines={1}
              style={{ fontSize: 9.5, fontWeight: '700', textAlign: 'left' }}
              modifiers={[width(34)]}
            >
              {Math.round(juzProgress) + '%'}
            </Text>
            <Text
              color={theme.text}
              maxLines={1}
              style={{ fontSize: 10, fontWeight: '700', textAlign: 'right' }}
              modifiers={[width(96)]}
            >
              {props.juzLabel}
            </Text>
          </Row>
          <Spacer modifiers={[height(4)]} />
          <LinearProgressIndicator
            progress={juzProgress / 100}
            color={theme.amberBar}
            trackColor={theme.ringTrack}
            modifiers={[width(130), height(8)]}
          />
          <Spacer modifiers={[height(10)]} />
          <Row horizontalAlignment="start" verticalAlignment="center">
            <Text
              color={theme.accent}
              maxLines={1}
              style={{ fontSize: 9.5, fontWeight: '700', textAlign: 'left' }}
              modifiers={[width(34)]}
            >
              {Math.round(hizbProgress) + '%'}
            </Text>
            <Text
              color={theme.text}
              maxLines={1}
              style={{ fontSize: 10, fontWeight: '700', textAlign: 'right' }}
              modifiers={[width(96)]}
            >
              {props.hizbLabel}
            </Text>
          </Row>
          <Spacer modifiers={[height(4)]} />
          <LinearProgressIndicator
            progress={hizbProgress / 100}
            color={theme.accent}
            trackColor={theme.ringTrack}
            modifiers={[width(130), height(8)]}
          />
          <Spacer modifiers={[height(10)]} />
          <Text
            color={theme.accent}
            maxLines={1}
            style={{ fontSize: 9.5, fontWeight: '700', textAlign: 'right' }}
            modifiers={[width(130)]}
          >
            {props.pagesReadLabel}
          </Text>
        </Column>
        <Spacer modifiers={[width(8)]} />
        <Column
          horizontalAlignment="center"
          verticalAlignment="center"
          modifiers={[width(108)]}
        >
          {ringUri ? (
            <Image
              source={{ uri: ringUri }}
              contentScale="fit"
              modifiers={[size(84, 84)]}
            />
          ) : (
            <Box contentAlignment="center" modifiers={[size(84, 84)]}>
              <Text
                color={theme.accent}
                style={{ fontSize: 20, fontWeight: '700' }}
              >
                {pageProgress + '%'}
              </Text>
            </Box>
          )}
          <Spacer modifiers={[height(2)]} />
          <Text
            color={theme.text}
            maxLines={2}
            style={{ fontSize: 8.5, fontWeight: '700', textAlign: 'center' }}
            modifiers={[width(108)]}
          >
            {props.pageCountLabel}
          </Text>
        </Column>
      </Row>
    </Column>
  );
};

export default createWidget(
  'MushafProgressWidget',
  MushafProgressWidget,
  INITIAL_PROPS,
);
