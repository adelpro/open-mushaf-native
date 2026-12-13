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
 * Minimalist collapsed audio player docked above the bottom bar during Mushaf reading.
 */
export function AudioMiniPlayer() {
  const [visible, setVisible] = useAtom(audioPlayerVisible);
  const currentPage = useAtomValue(currentSavedPage);
  const isBottomBarVisible = useAtomValue(bottomMenuState);
  const insets = useSafeAreaInsets();
  const { ayaData } = useQuranMetadata();
  const { primaryColor, cardColor, textColor, iconColor } = useColors();
  const [pickerOpen, setPickerOpen] = useState(false);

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
            borderColor: textColor + '22',
            paddingBottom: isBottomBarVisible ? 0 : insets.bottom,
          },
        ]}
      >
        <View style={styles.progressTrack}>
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
          <View style={styles.controls}>
            <Pressable
              onPress={() => {
                stop();
                setVisible(false);
              }}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="إغلاق مشغل التلاوة"
            >
              <XIcon size={18} color={iconColor} />
            </Pressable>

            <Pressable
              onPress={prevAyah}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="الآية السابقة"
            >
              <SkipBackIcon size={18} weight="fill" color={iconColor} />
            </Pressable>

            <Pressable
              onPress={togglePlayPause}
              style={[styles.playBtn, { backgroundColor: primaryColor }]}
              accessibilityRole="button"
              accessibilityLabel={
                status.playing ? 'إيقاف مؤقت' : 'تشغيل التلاوة'
              }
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
              onPress={nextAyah}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="الآية التالية"
            >
              <SkipForwardIcon size={18} weight="fill" color={iconColor} />
            </Pressable>
          </View>

          <Pressable
            onPress={() => setPickerOpen(true)}
            style={styles.meta}
            accessibilityRole="button"
            accessibilityLabel="اختيار القارئ"
          >
            <ThemedText
              numberOfLines={1}
              type="defaultSemiBold"
              style={styles.title}
            >
              {error ? error : titleText}
            </ThemedText>
            <ThemedText numberOfLines={1} style={styles.subtitle}>
              {selectedRecitation.reciterName} ▾
            </ThemedText>
          </Pressable>

          <View style={styles.badges}>
            <Pressable
              onPress={cyclePlaybackRate}
              style={[styles.chip, { borderColor: primaryColor + '55' }]}
              accessibilityRole="button"
              accessibilityLabel={`سرعة التلاوة ${playbackRate}x`}
            >
              <ThemedText style={[styles.chipText, { color: primaryColor }]}>
                {playbackRate}x
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={cycleRepeatMode}
              style={[
                styles.chip,
                {
                  borderColor:
                    repeatMode === 'off' ? textColor + '33' : primaryColor,
                  backgroundColor:
                    repeatMode === 'off' ? 'transparent' : primaryColor + '18',
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={REPEAT_LABEL[repeatMode]}
            >
              <RepeatIcon
                size={13}
                weight={repeatMode === 'off' ? 'regular' : 'bold'}
                color={repeatMode === 'off' ? iconColor : primaryColor}
              />
            </Pressable>
          </View>
        </View>
      </ThemedView>

      <NativeBottomSheet
        isPresented={pickerOpen}
        onDismiss={() => setPickerOpen(false)}
        containerColor={cardColor}
        snapPoints={['half', 'full']}
      >
        <View style={styles.sheetContainer}>
          <ThemedText type="defaultSemiBold" style={styles.sheetTitle}>
            اختر القارئ (إتقان)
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
                    setPickerOpen(false);
                  }}
                  style={[
                    styles.reciterRow,
                    selected && { backgroundColor: primaryColor + '16' },
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <View style={{ flex: 1 }}>
                    <ThemedText type="defaultSemiBold">
                      {item.reciterName}
                    </ThemedText>
                    <ThemedText style={styles.reciterMeta}>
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
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    elevation: 8,
    zIndex: 40,
  },
  progressTrack: {
    height: 3,
    width: '100%',
    backgroundColor: 'rgba(128,128,128,0.2)',
  },
  progressFill: {
    height: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    padding: 6,
  },
  playBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 13,
    fontFamily: 'Tajawal_700Bold',
  },
  subtitle: {
    fontSize: 11,
    opacity: 0.7,
    fontFamily: 'Tajawal_400Regular',
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 11,
    fontFamily: 'Tajawal_700Bold',
  },
  sheetContainer: {
    paddingVertical: 6,
    maxHeight: 380,
  },
  sheetTitle: {
    fontSize: 17,
    textAlign: 'center',
    marginBottom: 10,
    fontFamily: 'Tajawal_700Bold',
  },
  reciterList: {
    maxHeight: 320,
  },
  reciterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  reciterMeta: {
    fontSize: 12,
    opacity: 0.65,
  },
});
