import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Switch,
  TextInput,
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
  RepeatIcon,
  SkipBackIcon,
  SkipForwardIcon,
  XIcon,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NativeBottomSheet } from '@/components/ui';
import { useColors, useCurrentPage, useQuranMetadata } from '@/hooks';
import { useQuranAudioPlayer } from '@/hooks/useQuranAudioPlayer';
import {
  audioPlayerVisible,
  bottomMenuState,
  mushafRiwaya,
} from '@/jotai/atoms';
import {
  consumeAutoTurnedPage,
  isVerseInPageBounds,
  PageVerseAnchor,
  PageVerseBounds,
} from '@/utils/audioPageSync';
import { Mp3QuranV4Recitation } from '@/utils/mp3quranV4Audio';
import { resolveMushafLayout } from '@/utils/mushafLayout';

import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

const REPEAT_LABEL: Record<'off' | 'ayah' | 'page', string> = {
  off: 'دون تكرار',
  ayah: 'تكرار آية',
  page: 'تكرار سورة',
};

/**
 * Minimalist docked audio player positioned in normal flex flow below the Mushaf
 * so the reading page resizes cleanly above it without overlap.
 */
export function AudioMiniPlayer() {
  const [visible, setVisible] = useAtom(audioPlayerVisible);
  const { currentPage } = useCurrentPage();
  const isBottomBarVisible = useAtomValue(bottomMenuState);
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const layout = resolveMushafLayout(mushafRiwayaValue);
  const insets = useSafeAreaInsets();
  const { ayaData, surahData } = useQuranMetadata();
  const {
    primaryColor,
    onPrimaryColor,
    cardColor,
    backgroundColor,
    textColor,
    iconColor,
    hairlineColor,
    dangerColor,
  } = useColors();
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
    if (!query) return recitations;
    return recitations.filter(
      (r) => r.reciterName.includes(query) || r.riwayahName.includes(query),
    );
  }, [recitations, reciterQuery]);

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
              <ThemedText type="defaultSemiBold" style={styles.sheetTitle}>
                {titleText}
              </ThemedText>
              <ThemedText style={[styles.sheetSubtitle, { color: iconColor }]}>
                {selectedRecitation.reciterName} ·{' '}
                {selectedRecitation.riwayahName}
              </ThemedText>
            </View>

            <Pressable
              onPress={handleClosePlayer}
              hitSlop={4}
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
              <SkipForwardIcon size={18} weight="fill" color={textColor} />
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
                <ActivityIndicator size="small" color={onPrimaryColor} />
              ) : status.playing ? (
                <PauseIcon size={20} weight="fill" color={onPrimaryColor} />
              ) : (
                <PlayIcon size={20} weight="fill" color={onPrimaryColor} />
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
              <SkipBackIcon size={18} weight="fill" color={textColor} />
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

          <View style={[styles.togglesCard, { borderColor: hairlineColor }]}>
            <Pressable
              onPress={toggleAutoPageTurn}
              style={[styles.toggleRow, { borderBottomColor: hairlineColor }]}
              accessibilityRole="switch"
              accessibilityState={{ checked: autoPageTurn }}
              accessibilityLabel="تقليب الصفحة تلقائيًا"
            >
              <View style={styles.toggleTextGroup}>
                <ThemedText style={styles.toggleTitle}>
                  تقليب الصفحة تلقائيًا
                </ThemedText>
                <ThemedText
                  style={[styles.toggleSubtitle, { color: iconColor }]}
                >
                  الانتقال للصفحة التالية عند نهاية الصفحة
                </ThemedText>
              </View>
              <Switch
                value={autoPageTurn}
                onValueChange={toggleAutoPageTurn}
                trackColor={{ false: hairlineColor, true: primaryColor + '88' }}
                thumbColor={autoPageTurn ? primaryColor : '#f4f3f4'}
              />
            </Pressable>

            <Pressable
              onPress={toggleContinueNextSurah}
              style={[styles.toggleRow, { borderBottomColor: hairlineColor }]}
              accessibilityRole="switch"
              accessibilityState={{ checked: continueNextSurah }}
              accessibilityLabel="متابعة السورة التالية"
            >
              <View style={styles.toggleTextGroup}>
                <ThemedText style={styles.toggleTitle}>
                  متابعة السورة التالية
                </ThemedText>
                <ThemedText
                  style={[styles.toggleSubtitle, { color: iconColor }]}
                >
                  الاستمرار في السورة التالية تلقائيًا
                </ThemedText>
              </View>
              <Switch
                value={continueNextSurah}
                onValueChange={toggleContinueNextSurah}
                trackColor={{ false: hairlineColor, true: primaryColor + '88' }}
                thumbColor={continueNextSurah ? primaryColor : '#f4f3f4'}
              />
            </Pressable>

            <Pressable
              onPress={toggleAyahHighlight}
              style={styles.toggleRowLast}
              accessibilityRole="switch"
              accessibilityState={{ checked: ayahHighlightEnabled }}
              accessibilityLabel="تمييز الآية أثناء التشغيل"
            >
              <View style={styles.toggleTextGroup}>
                <ThemedText style={styles.toggleTitle}>
                  تمييز الآية أثناء التشغيل
                </ThemedText>
                <ThemedText
                  style={[styles.toggleSubtitle, { color: iconColor }]}
                >
                  إبراز الآية والكلمة المقروءة أثناء التلاوة
                </ThemedText>
              </View>
              <Switch
                value={ayahHighlightEnabled}
                onValueChange={toggleAyahHighlight}
                trackColor={{ false: hairlineColor, true: primaryColor + '88' }}
                thumbColor={ayahHighlightEnabled ? primaryColor : '#f4f3f4'}
              />
            </Pressable>
          </View>

          <ThemedText
            style={[styles.reciterSectionTitle, { color: iconColor }]}
          >
            القارئ (تتبّع بالكلمة · {recitations.length})
          </ThemedText>

          {recitations.length > 8 && (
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
          )}

          <FlatList
            data={filteredRecitations}
            keyExtractor={(item: Mp3QuranV4Recitation) => item.code}
            keyboardShouldPersistTaps="handled"
            style={styles.reciterList}
            renderItem={({ item }) => {
              const selected = item.code === selectedRecitation.code;
              return (
                <Pressable
                  onPress={() => {
                    selectRecitation(item.code);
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
    gap: 10,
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
    height: 40,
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
  togglesCard: {
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  toggleRowLast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    gap: 10,
  },
  toggleTextGroup: {
    flex: 1,
    gap: 1,
  },
  toggleTitle: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    textAlign: 'left',
  },
  toggleSubtitle: {
    fontSize: 11,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
  reciterSectionTitle: {
    fontSize: 12,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    marginTop: 2,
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
    maxHeight: 200,
  },
  reciterRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  reciterMeta: {
    fontSize: 12,
  },
});
