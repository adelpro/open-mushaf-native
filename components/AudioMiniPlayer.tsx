import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { useAtom, useAtomValue } from 'jotai/react';
import { getFirstVerseOfPage } from 'open-quran-view/view/rn';

import {
  CheckIcon,
  DotsThreeIcon,
  GaugeIcon,
  MagnifyingGlassIcon,
  PauseIcon,
  PlayIcon,
  PushPinIcon,
  RepeatIcon,
  SkipBackIcon,
  SkipForwardIcon,
  WaveformIcon,
  XIcon,
} from '@/components/icons';
import { NativeBottomSheet } from '@/components/ui';
import { useColors, useCurrentPage, useQuranMetadata } from '@/hooks';
import { useQuranAudioPlayer } from '@/hooks/useQuranAudioPlayer';
import {
  audioPlayerVisible,
  mushafRiwaya,
  pinnedReciterCodes,
} from '@/jotai/atoms';
import { formatArabicCount } from '@/utils/arabicPlural';
import {
  consumeAutoTurnedPage,
  isVerseInPageBounds,
  PageVerseAnchor,
  PageVerseBounds,
} from '@/utils/audioPageSync';
import type { AudioStreamQuality } from '@/utils/audioQuality';
import { Mp3QuranV4Recitation } from '@/utils/mp3quranV4Audio';
import { resolveMushafLayout } from '@/utils/mushafLayout';

import { Tag } from './Tag';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

const REPEAT_LABEL: Record<'off' | 'ayah' | 'page', string> = {
  off: 'دون تكرار',
  ayah: 'تكرار آية',
  page: 'تكرار سورة',
};

const STREAM_QUALITY_LABEL: Record<AudioStreamQuality, string> = {
  original: 'عالية',
  mp3_64: 'متوسطة',
  opus_48: 'منخفضة',
};

const STREAM_QUALITY_A11Y_LABEL: Record<AudioStreamQuality, string> = {
  original: 'عالية',
  mp3_64: 'متوسطة 64 كيلوبت',
  opus_48: 'منخفضة Opus 48',
};

/**
 * Minimalist docked audio player positioned in normal flex flow below the Mushaf
 * so the reading page resizes cleanly above it without overlap.
 */
export function AudioMiniPlayer() {
  const [visible, setVisible] = useAtom(audioPlayerVisible);
  const { currentPage } = useCurrentPage();
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const layout = resolveMushafLayout(mushafRiwayaValue);
  const { ayaData, surahData } = useQuranMetadata();
  const {
    primaryColor,
    onPrimaryColor,
    cardColor,
    backgroundColor,
    textColor,
    iconColor,
    hairlineColor,
  } = useColors();
  const { height: windowHeight } = useWindowDimensions();
  const reciterListMaxHeight = Math.max(
    180,
    Math.min(340, Math.round(windowHeight * 0.36)),
  );
  const [pinnedCodes, setPinnedCodes] = useAtom(pinnedReciterCodes);
  const [moreOpen, setMoreOpen] = useState(false);
  const [reciterQuery, setReciterQuery] = useState('');
  const [resolvedPage, setResolvedPage] = useState<{
    pageKey: string;
    start: PageVerseAnchor;
    nextStart: PageVerseAnchor | null;
  } | null>(null);

  const pageKey = `${layout}:${currentPage}`;
  useEffect(() => {
    let active = true;
    void Promise.all([
      getFirstVerseOfPage(currentPage, layout),
      getFirstVerseOfPage(currentPage + 1, layout),
    ]).then(([loc, nextLoc]) => {
      if (!active || !loc) return;
      setResolvedPage({
        pageKey,
        start: {
          surah: loc.surah,
          verse: loc.verse,
          wordPosition: loc.wordPosition > 0 ? loc.wordPosition : 1,
        },
        nextStart: nextLoc
          ? {
              surah: nextLoc.surah,
              verse: nextLoc.verse,
              wordPosition: nextLoc.wordPosition > 0 ? nextLoc.wordPosition : 1,
            }
          : null,
      });
    });
    return () => {
      active = false;
    };
  }, [currentPage, layout, pageKey]);

  const pageBounds = useMemo<PageVerseBounds | null>(() => {
    if (!resolvedPage || resolvedPage.pageKey !== pageKey) return null;
    return {
      start: resolvedPage.start,
      nextStart: resolvedPage.nextStart,
    };
  }, [pageKey, resolvedPage]);

  const pageMeta = useMemo(() => {
    if (resolvedPage && resolvedPage.pageKey === pageKey) {
      return {
        surah: resolvedPage.start.surah,
        aya: resolvedPage.start.verse,
        wordPosition: resolvedPage.start.wordPosition,
      };
    }
    const first = ayaData[currentPage]?.[0];
    return {
      surah: first?.[0] ?? 1,
      aya: first?.[1] ?? 1,
      wordPosition: 1,
    };
  }, [ayaData, currentPage, pageKey, resolvedPage]);

  const {
    recitations,
    selectedRecitation,
    currentTrack,
    activeAyah,
    status,
    playbackRate,
    streamQuality,
    repeatMode,
    autoPageTurn,
    continueNextSurah,
    ayahHighlightEnabled,
    loading,
    isPendingPlay,
    error,
    togglePlayPause,
    playSurahAyah,
    nextAyah,
    prevAyah,
    cyclePlaybackRate,
    cycleRepeatMode,
    cycleStreamQuality,
    toggleAutoPageTurn,
    toggleContinueNextSurah,
    toggleAyahHighlight,
    selectRecitation,
    resetTrack,
    stop,
  } = useQuranAudioPlayer(
    pageMeta.surah,
    pageMeta.aya,
    pageMeta.wordPosition,
    pageBounds,
  );

  const prevVisibleRef = useRef(visible);
  useEffect(() => {
    if (prevVisibleRef.current && !visible) {
      stop();
    }
    prevVisibleRef.current = visible;
  }, [stop, visible]);

  const lastSyncedPageKeyRef = useRef(pageKey);
  useEffect(() => {
    if (!visible) {
      lastSyncedPageKeyRef.current = pageKey;
      return;
    }
    if (!resolvedPage || resolvedPage.pageKey !== pageKey) return;
    if (lastSyncedPageKeyRef.current === pageKey) return;
    lastSyncedPageKeyRef.current = pageKey;

    if (consumeAutoTurnedPage(currentPage)) return;

    const activeIsOnNewPage =
      activeAyah != null &&
      isVerseInPageBounds(
        { surah: activeAyah.surah, verse: activeAyah.aya },
        pageBounds,
      );
    if (activeIsOnNewPage) return;

    if (status.playing || loading || status.isBuffering || isPendingPlay) {
      void playSurahAyah(
        resolvedPage.start.surah,
        resolvedPage.start.verse,
        resolvedPage.start.wordPosition,
      );
    } else if (currentTrack) {
      resetTrack();
    }
  }, [
    activeAyah,
    currentPage,
    currentTrack,
    isPendingPlay,
    loading,
    pageBounds,
    pageKey,
    playSurahAyah,
    resetTrack,
    resolvedPage,
    status.isBuffering,
    status.playing,
    visible,
  ]);

  const filteredRecitations = useMemo(() => {
    const query = reciterQuery.trim();
    const list = query
      ? recitations.filter(
          (r) => r.reciterName.includes(query) || r.riwayahName.includes(query),
        )
      : recitations;
    if (pinnedCodes.length === 0) return list;
    const pinnedOrder = new Map(
      pinnedCodes.map((code, index) => [code, index]),
    );
    return [...list].sort((a, b) => {
      const aOrder = pinnedOrder.get(a.code);
      const bOrder = pinnedOrder.get(b.code);
      if (aOrder != null && bOrder != null) return aOrder - bOrder;
      if (aOrder != null) return -1;
      if (bOrder != null) return 1;
      return 0;
    });
  }, [pinnedCodes, recitations, reciterQuery]);

  const togglePinnedReciter = (code: string) => {
    setPinnedCodes((previous) =>
      previous.includes(code)
        ? previous.filter((item) => item !== code)
        : [...previous, code],
    );
  };

  const pageSurahName = useMemo(
    () => surahData.find((s) => s.number === pageMeta.surah)?.name,
    [pageMeta.surah, surahData],
  );

  if (!visible) return null;

  const progress =
    status.duration > 0
      ? Math.min(1, Math.max(0, status.currentTime / status.duration))
      : 0;

  const titleText = currentTrack
    ? `سورة ${currentTrack.surahName}${activeAyah ? ` • آية ${activeAyah.aya}` : ''}`
    : pageSurahName
      ? `سورة ${pageSurahName} • آية ${pageMeta.aya}`
      : `صفحة ${currentPage} • آية ${pageMeta.aya}`;

  const handleClosePlayer = () => {
    stop();
    setMoreOpen(false);
    setVisible(false);
  };

  return (
    <>
      <ThemedView
        style={[
          styles.container,
          {
            backgroundColor: cardColor,
            borderTopColor: hairlineColor,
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
            hitSlop={4}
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
              <ActivityIndicator size="small" color={onPrimaryColor} />
            ) : status.playing ? (
              <PauseIcon size={18} weight="fill" color={onPrimaryColor} />
            ) : (
              <PlayIcon size={18} weight="fill" color={onPrimaryColor} />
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

          <View style={styles.trailingActions}>
            <Pressable
              onPress={() => setMoreOpen(true)}
              hitSlop={4}
              style={({ pressed }) => [
                styles.barIconBtn,
                { opacity: pressed ? 0.65 : 1 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="المزيد من خيارات التلاوة"
            >
              <DotsThreeIcon size={22} weight="bold" color={textColor} />
            </Pressable>

            <Pressable
              onPress={handleClosePlayer}
              hitSlop={4}
              style={({ pressed }) => [
                styles.barIconBtn,
                { opacity: pressed ? 0.65 : 1 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="إغلاق مشغل التلاوة"
            >
              <XIcon size={18} weight="bold" color={iconColor} />
            </Pressable>
          </View>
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
              <ThemedText
                type="defaultSemiBold"
                numberOfLines={1}
                style={styles.sheetTitle}
              >
                {titleText}
              </ThemedText>
              <ThemedText
                numberOfLines={1}
                style={[styles.sheetSubtitle, { color: iconColor }]}
              >
                {selectedRecitation.reciterName}
              </ThemedText>
            </View>

            <Pressable
              onPress={() => setMoreOpen(false)}
              hitSlop={6}
              style={({ pressed }) => [
                styles.sheetCloseBtn,
                { opacity: pressed ? 0.65 : 1 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="إغلاق خيارات التلاوة"
            >
              <XIcon size={18} color={iconColor} />
            </Pressable>
          </View>

          <View style={styles.transportRow}>
            <Pressable
              onPress={prevAyah}
              hitSlop={8}
              style={({ pressed }) => [
                styles.transportBtn,
                { opacity: pressed ? 0.55 : 1 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="الآية السابقة"
            >
              <SkipForwardIcon size={24} weight="fill" color={textColor} />
            </Pressable>

            <Pressable
              onPress={togglePlayPause}
              hitSlop={4}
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
                <ActivityIndicator size="small" color={onPrimaryColor} />
              ) : status.playing ? (
                <PauseIcon size={20} weight="fill" color={onPrimaryColor} />
              ) : (
                <PlayIcon size={20} weight="fill" color={onPrimaryColor} />
              )}
            </Pressable>

            <Pressable
              onPress={nextAyah}
              hitSlop={8}
              style={({ pressed }) => [
                styles.transportBtn,
                { opacity: pressed ? 0.55 : 1 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="الآية التالية"
            >
              <SkipBackIcon size={24} weight="fill" color={textColor} />
            </Pressable>
          </View>

          <View style={styles.optionsRow}>
            <Tag
              label={`السرعة ${playbackRate}x`}
              onPress={cyclePlaybackRate}
              accessibilityLabel={`سرعة التلاوة ${playbackRate}x`}
              leading={
                <GaugeIcon size={16} weight="regular" color={iconColor} />
              }
              style={styles.controlTag}
            />
            <Tag
              label={REPEAT_LABEL[repeatMode]}
              selected={repeatMode !== 'off'}
              onPress={cycleRepeatMode}
              accessibilityLabel={REPEAT_LABEL[repeatMode]}
              leading={
                <RepeatIcon
                  size={16}
                  weight={repeatMode === 'off' ? 'regular' : 'bold'}
                  color={repeatMode === 'off' ? iconColor : primaryColor}
                />
              }
              style={styles.controlTag}
            />
            <Tag
              label={STREAM_QUALITY_LABEL[streamQuality]}
              tone="accent"
              onPress={cycleStreamQuality}
              accessibilityLabel={`جودة البث: ${STREAM_QUALITY_A11Y_LABEL[streamQuality]}`}
              leading={<WaveformIcon size={16} color={primaryColor} />}
              style={styles.controlTag}
            />
          </View>

          <View style={styles.toggleChipsRow}>
            <Tag
              label="تقليب الصفحة"
              size="sm"
              selected={autoPageTurn}
              onPress={toggleAutoPageTurn}
              accessibilityRole="switch"
              accessibilityLabel="تقليب الصفحة تلقائيًا"
              accessibilityState={{ checked: autoPageTurn }}
              style={styles.toggleTag}
            />
            <Tag
              label="السورة التالية"
              size="sm"
              selected={continueNextSurah}
              onPress={toggleContinueNextSurah}
              accessibilityRole="switch"
              accessibilityLabel="متابعة السورة التالية"
              accessibilityState={{ checked: continueNextSurah }}
              style={styles.toggleTag}
            />
            <Tag
              label="تمييز الآية"
              size="sm"
              selected={ayahHighlightEnabled}
              onPress={toggleAyahHighlight}
              accessibilityRole="switch"
              accessibilityLabel="تمييز الآية أثناء التشغيل"
              accessibilityState={{ checked: ayahHighlightEnabled }}
              style={styles.toggleTag}
            />
          </View>

          <View style={styles.reciterHeaderRow}>
            <ThemedText
              style={[styles.reciterSectionTitle, { color: textColor }]}
            >
              القارئ
            </ThemedText>
            <ThemedText style={[styles.reciterCount, { color: iconColor }]}>
              {formatArabicCount(
                filteredRecitations.length === recitations.length
                  ? recitations.length
                  : filteredRecitations.length,
                RECITER_NOUNS,
              )}
            </ThemedText>
          </View>

          <View
            style={[
              styles.searchBox,
              { backgroundColor, borderColor: hairlineColor },
            ]}
          >
            <MagnifyingGlassIcon size={16} color={iconColor} />
            <TextInput
              value={reciterQuery}
              onChangeText={setReciterQuery}
              placeholder="ابحث عن قارئ..."
              placeholderTextColor={iconColor}
              style={[styles.searchInput, { color: textColor }]}
              textAlign="right"
            />
          </View>

          <FlatList
            data={filteredRecitations}
            keyExtractor={(item: Mp3QuranV4Recitation) => item.code}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            style={[styles.reciterList, { maxHeight: reciterListMaxHeight }]}
            ListEmptyComponent={
              <ThemedText style={[styles.emptyReciters, { color: iconColor }]}>
                لا يوجد قارئ مطابق
              </ThemedText>
            }
            renderItem={({ item }) => {
              const selected = item.code === selectedRecitation.code;
              const pinned = pinnedCodes.includes(item.code);
              return (
                <View
                  style={[
                    styles.reciterRow,
                    selected && { backgroundColor: primaryColor + '12' },
                  ]}
                >
                  <Pressable
                    onPress={() => {
                      selectRecitation(item.code);
                      setMoreOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.reciterMain,
                      { opacity: pressed ? 0.7 : 1 },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={item.reciterName}
                    accessibilityState={{ selected }}
                  >
                    <ThemedText
                      numberOfLines={1}
                      type="defaultSemiBold"
                      style={styles.reciterName}
                    >
                      {item.reciterName}
                    </ThemedText>
                    {selected ? (
                      <CheckIcon size={18} weight="bold" color={primaryColor} />
                    ) : null}
                  </Pressable>
                  <Pressable
                    onPress={() => togglePinnedReciter(item.code)}
                    hitSlop={6}
                    style={({ pressed }) => [
                      styles.pinReciterBtn,
                      {
                        backgroundColor: pinned
                          ? primaryColor + '12'
                          : 'transparent',
                        borderColor: pinned
                          ? primaryColor + '40'
                          : hairlineColor,
                        opacity: pressed ? 0.65 : 1,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={
                      pinned
                        ? `إلغاء تثبيت ${item.reciterName}`
                        : `تثبيت ${item.reciterName}`
                    }
                    accessibilityState={{ selected: pinned }}
                  >
                    <PushPinIcon
                      size={16}
                      weight={pinned ? 'fill' : 'regular'}
                      color={pinned ? primaryColor : iconColor}
                    />
                  </Pressable>
                </View>
              );
            }}
          />
        </View>
      </NativeBottomSheet>
    </>
  );
}

const RECITER_NOUNS = {
  one: 'قارئ واحد',
  two: 'قارئان',
  few: 'قرّاء',
  many: 'قارئًا',
  other: 'قارئ',
};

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
    gap: 10,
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
  trailingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  barIconBtn: {
    width: 34,
    height: 34,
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
  },
  sheetSubtitle: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    paddingVertical: 2,
  },
  transportBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transportPlayBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 14,
  },
  controlTag: {
    flex: 1,
    alignSelf: 'stretch',
    minHeight: 40,
    paddingVertical: 8,
  },
  toggleChipsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  toggleTag: {
    flex: 1,
    alignSelf: 'stretch',
    minHeight: 36,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  reciterHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  reciterSectionTitle: {
    fontSize: 13,
    fontFamily: 'Tajawal_700Bold',
  },
  reciterCount: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 38,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Tajawal_400Regular',
    paddingVertical: 0,
  },
  reciterList: {
    borderRadius: 10,
  },
  reciterRow: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 10,
    gap: 4,
  },
  reciterMain: {
    flex: 1,
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 6,
  },
  reciterName: {
    flex: 1,
    fontSize: 15,
  },
  pinReciterBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyReciters: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 20,
  },
});
