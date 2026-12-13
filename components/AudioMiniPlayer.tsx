import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { useAtom, useAtomValue } from 'jotai/react';
import {
  CheckIcon,
  DotsThreeIcon,
  GaugeIcon,
  PauseIcon,
  PlayIcon,
  RepeatIcon,
  SkipBackIcon,
  SkipForwardIcon,
  XIcon,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NativeBottomSheet } from '@/components/ui';
import { useColors, useQuranMetadata } from '@/hooks';
import { useItqanAudioPlayer } from '@/hooks/useItqanAudioPlayer';
import {
  audioPlayerVisible,
  bottomMenuState,
  currentSavedPage,
} from '@/jotai/atoms';
import { ItqanRecitation } from '@/utils/itqanAudio';

import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

const REPEAT_LABEL: Record<'off' | 'ayah' | 'page', string> = {
  off: 'بدون تكرار',
  ayah: 'تكرار آية',
  page: 'تكرار سورة',
};

/**
 * Minimalist docked audio player positioned in normal flex flow below the Mushaf
 * so the reading page resizes cleanly above it without overlap.
 */
export function AudioMiniPlayer() {
  const [visible, setVisible] = useAtom(audioPlayerVisible);
  const currentPage = useAtomValue(currentSavedPage);
  const isBottomBarVisible = useAtomValue(bottomMenuState);
  const insets = useSafeAreaInsets();
  const { ayaData } = useQuranMetadata();
  const {
    primaryColor,
    cardColor,
    textColor,
    iconColor,
    hairlineColor,
    dangerColor,
  } = useColors();
  const [moreOpen, setMoreOpen] = useState(false);

  const pageMeta = useMemo(() => {
    const pageAyas = ayaData[currentPage - 1];
    const first = pageAyas?.[0];
    return {
      surah: first?.[0] ?? 1,
      aya: first?.[1] ?? 1,
    };
  }, [ayaData, currentPage]);

  const {
    recitations,
    selectedRecitation,
    currentTrack,
    activeAyah,
    status,
    playbackRate,
    repeatMode,
    loading,
    error,
    togglePlayPause,
    nextAyah,
    prevAyah,
    cyclePlaybackRate,
    cycleRepeatMode,
    selectRecitation,
    stop,
  } = useItqanAudioPlayer(pageMeta.surah, pageMeta.aya);

  if (!visible) return null;

  const progress =
    status.duration > 0
      ? Math.min(1, Math.max(0, status.currentTime / status.duration))
      : 0;

  const titleText = currentTrack
    ? `سورة ${currentTrack.surahName}${activeAyah ? ` • آية ${activeAyah.aya}` : ''}`
    : selectedRecitation.name;

  return (
    <>
      <ThemedView
        style={[
          styles.container,
          {
            backgroundColor: cardColor,
            borderTopColor: hairlineColor,
            paddingBottom: isBottomBarVisible ? 0 : insets.bottom,
          },
        ]}
      >
        <View
          style={[
            styles.progressTrack,
            { backgroundColor: hairlineColor + '99' },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress * 100}%`,
                backgroundColor: primaryColor,
              },
            ]}
          />
        </View>

        <View style={styles.row}>
          <Pressable
            onPress={togglePlayPause}
            style={({ pressed }) => [
              styles.playBtn,
              {
                backgroundColor: primaryColor,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={status.playing ? 'إيقاف مؤقت' : 'تشغيل التلاوة'}
          >
            {loading || status.isBuffering ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : status.playing ? (
              <PauseIcon size={18} weight="fill" color="#ffffff" />
            ) : (
              <PlayIcon size={18} weight="fill" color="#ffffff" />
            )}
          </Pressable>

          <Pressable
            onPress={() => setMoreOpen(true)}
            style={({ pressed }) => [
              styles.meta,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="خيارات التلاوة والقارئ"
          >
            <ThemedText
              numberOfLines={1}
              type="defaultSemiBold"
              style={styles.title}
            >
              {error ? error : titleText}
            </ThemedText>
            <ThemedText
              numberOfLines={1}
              style={[styles.subtitle, { color: iconColor }]}
            >
              {selectedRecitation.reciterName}
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => setMoreOpen(true)}
            style={({ pressed }) => [
              styles.moreBtn,
              { opacity: pressed ? 0.65 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="المزيد من خيارات التلاوة"
          >
            <DotsThreeIcon size={22} weight="bold" color={textColor} />
          </Pressable>
        </View>
      </ThemedView>

      <NativeBottomSheet
        isPresented={moreOpen}
        onDismiss={() => setMoreOpen(false)}
        containerColor={cardColor}
        snapPoints={['half', 'full']}
      >
        <View style={styles.sheetContainer}>
          <View
            style={[styles.sheetHeader, { borderBottomColor: hairlineColor }]}
          >
            <View style={styles.sheetTitleGroup}>
              <ThemedText type="defaultSemiBold" style={styles.sheetTitle}>
                {titleText}
              </ThemedText>
              <ThemedText style={[styles.sheetSubtitle, { color: iconColor }]}>
                {selectedRecitation.reciterName} ·{' '}
                {selectedRecitation.riwayahName}
              </ThemedText>
            </View>

            <Pressable
              onPress={() => {
                stop();
                setMoreOpen(false);
                setVisible(false);
              }}
              style={({ pressed }) => [
                styles.closeBtn,
                { opacity: pressed ? 0.65 : 1 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="إغلاق مشغل التلاوة"
            >
              <XIcon size={18} color={dangerColor} />
            </Pressable>
          </View>

          <View style={styles.transportRow}>
            <Pressable
              onPress={prevAyah}
              style={({ pressed }) => [
                styles.transportBtn,
                {
                  borderColor: hairlineColor,
                  opacity: pressed ? 0.65 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="الآية السابقة"
            >
              <SkipBackIcon size={18} weight="fill" color={textColor} />
              <ThemedText style={styles.transportLabel}>السابقة</ThemedText>
            </Pressable>

            <Pressable
              onPress={togglePlayPause}
              style={({ pressed }) => [
                styles.transportPlayBtn,
                {
                  backgroundColor: primaryColor,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={
                status.playing ? 'إيقاف مؤقت' : 'تشغيل التلاوة'
              }
            >
              {loading || status.isBuffering ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : status.playing ? (
                <PauseIcon size={20} weight="fill" color="#ffffff" />
              ) : (
                <PlayIcon size={20} weight="fill" color="#ffffff" />
              )}
            </Pressable>

            <Pressable
              onPress={nextAyah}
              style={({ pressed }) => [
                styles.transportBtn,
                {
                  borderColor: hairlineColor,
                  opacity: pressed ? 0.65 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="الآية التالية"
            >
              <SkipForwardIcon size={18} weight="fill" color={textColor} />
              <ThemedText style={styles.transportLabel}>التالية</ThemedText>
            </Pressable>
          </View>

          <View style={styles.optionsRow}>
            <Pressable
              onPress={cyclePlaybackRate}
              style={({ pressed }) => [
                styles.optionBtn,
                {
                  borderColor: hairlineColor,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`سرعة التلاوة ${playbackRate}x`}
            >
              <GaugeIcon size={16} color={primaryColor} />
              <ThemedText style={[styles.optionText, { color: textColor }]}>
                السرعة {playbackRate}x
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={cycleRepeatMode}
              style={({ pressed }) => [
                styles.optionBtn,
                {
                  borderColor:
                    repeatMode === 'off' ? hairlineColor : primaryColor,
                  backgroundColor:
                    repeatMode === 'off' ? 'transparent' : primaryColor + '12',
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={REPEAT_LABEL[repeatMode]}
            >
              <RepeatIcon
                size={16}
                weight={repeatMode === 'off' ? 'regular' : 'bold'}
                color={repeatMode === 'off' ? iconColor : primaryColor}
              />
              <ThemedText
                style={[
                  styles.optionText,
                  { color: repeatMode === 'off' ? textColor : primaryColor },
                ]}
              >
                {REPEAT_LABEL[repeatMode]}
              </ThemedText>
            </Pressable>
          </View>

          <ThemedText
            style={[styles.reciterSectionTitle, { color: iconColor }]}
          >
            القارئ (إتقان)
          </ThemedText>
          <FlatList
            data={recitations}
            keyExtractor={(item: ItqanRecitation) => String(item.id)}
            style={styles.reciterList}
            renderItem={({ item }) => {
              const selected = item.id === selectedRecitation.id;
              return (
                <Pressable
                  onPress={() => {
                    selectRecitation(item.id);
                    setMoreOpen(false);
                  }}
                  style={[
                    styles.reciterRow,
                    { borderBottomColor: hairlineColor },
                    selected && { backgroundColor: primaryColor + '12' },
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <View style={{ flex: 1 }}>
                    <ThemedText type="defaultSemiBold">
                      {item.reciterName}
                    </ThemedText>
                    <ThemedText
                      style={[styles.reciterMeta, { color: iconColor }]}
                    >
                      {item.riwayahName}
                    </ThemedText>
                  </View>
                  {selected ? (
                    <CheckIcon size={18} weight="bold" color={primaryColor} />
                  ) : null}
                </Pressable>
              );
            }}
          />
        </View>
      </NativeBottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  progressTrack: {
    height: 2.5,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 12,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 1,
  },
  title: {
    fontSize: 13,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  subtitle: {
    fontSize: 11,
    fontFamily: 'Tajawal_400Regular',
    includeFontPadding: false,
  },
  moreBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetContainer: {
    paddingVertical: 4,
    gap: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  sheetTitleGroup: {
    flex: 1,
    gap: 2,
  },
  sheetTitle: {
    fontSize: 16,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
  },
  sheetSubtitle: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  transportBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  transportLabel: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  transportPlayBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  optionBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  optionText: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  reciterSectionTitle: {
    fontSize: 12,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    marginTop: 2,
  },
  reciterList: {
    maxHeight: 240,
  },
  reciterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  reciterMeta: {
    fontSize: 12,
  },
});
