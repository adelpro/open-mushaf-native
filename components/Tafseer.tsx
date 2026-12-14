import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { useRouter } from 'expo-router';
import { useAtom, useSetAtom } from 'jotai/react';
import {
  ArrowClockwiseIcon,
  CaretDownIcon,
  CaretUpIcon,
  CheckCircleIcon,
  CloudSlashIcon,
  DownloadSimpleIcon,
  PlayCircleIcon,
} from 'phosphor-react-native';

import {
  AYAH_TAFSEERS_LIST,
  DEFAULT_TAFSEER,
  DEFAULT_WORD_TAFSEER,
  fetchTafseerPayload,
  TAFSEER_ARABIC_LABEL,
  TAFSEER_SOURCE,
  TafseerKey,
  WORD_TAFSEERS_LIST,
} from '@/constants/TafseerCdn';
import {
  extractWordParagraphs,
  hasNoTafseerContent,
  parseTafseerParagraphs,
  selectQuranWordsEntry,
  useColors,
  useDownloadStatus,
  useQuranMetadata,
  type WordTafseerMap,
} from '@/hooks';
import {
  audioPlayerVisible,
  audioTargetAyah,
  tafseerMode,
  type TafseerMode,
  tafseerTab,
  wordTafseerTab,
} from '@/jotai/atoms';
import { TafseerAya } from '@/types';
import { persistTafseerBytes, readTafseerFromDisk } from '@/utils/downloads';

import { ThemedButton } from './ThemedButton';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

type TafseerPayloadData = TafseerAya[] | WordTafseerMap;

type Props = {
  aya: number;
  surah: number;
  wordText?: string;
  wordPosition?: number | null;
  charType?: string;
  opacity?: number;
  onRequestClose?: () => void;
};

export function Tafseer({
  aya,
  surah,
  wordText,
  wordPosition,
  charType,
  opacity = 1,
  onRequestClose,
}: Props) {
  const {
    tintColor,
    textColor,
    primaryColor,
    cardColor,
    iconColor,
    hairlineColor,
  } = useColors();
  const { surahData, specsData } = useQuranMetadata();
  const { countBesmalAya } = specsData ?? {};
  const router = useRouter();
  const { tafseerIsDownloaded } = useDownloadStatus();

  const setAudioPlayerVisible = useSetAtom(audioPlayerVisible);
  const setAudioTargetAyah = useSetAtom(audioTargetAyah);

  const [persistedMode, setPersistedMode] = useAtom(tafseerMode);
  const [ayahBookRaw, setAyahBookRaw] = useAtom(tafseerTab);
  const [wordBookRaw, setWordBookRaw] = useAtom(wordTafseerTab);

  const [modeOverride, setModeOverride] = useState<TafseerMode | null>(null);
  const [booksExpanded, setBooksExpanded] = useState(false);

  const canShowWordMode = Boolean(wordText && charType !== 'end');
  const activeMode: TafseerMode = canShowWordMode
    ? (modeOverride ?? persistedMode)
    : 'ayah';

  const bookList =
    activeMode === 'word' ? WORD_TAFSEERS_LIST : AYAH_TAFSEERS_LIST;
  const rawSelection = activeMode === 'word' ? wordBookRaw : ayahBookRaw;
  const selectedBook: TafseerKey = bookList.includes(rawSelection)
    ? rawSelection
    : activeMode === 'word'
      ? DEFAULT_WORD_TAFSEER
      : DEFAULT_TAFSEER;

  const cacheRef = useRef<Partial<Record<TafseerKey, TafseerPayloadData>>>({});
  const [tafseerData, setTafseerData] = useState<TafseerPayloadData | null>(
    null,
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState<number>(0);
  const [, setCacheVersion] = useState<number>(0);

  useEffect(() => {
    setModeOverride(null);
    setBooksExpanded(false);
  }, [surah, aya, wordText, charType]);

  const surahName = useMemo(
    () => surahData.find((s) => s.number === surah)?.name ?? '',
    [surah, surahData],
  );

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;
    let persistTimer: ReturnType<typeof setTimeout> | undefined;

    const loadTafseer = async () => {
      const cached = cacheRef.current[selectedBook];
      if (cached !== undefined) {
        setTafseerData(cached);
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      setTafseerData(null);

      try {
        const diskRaw = await readTafseerFromDisk(selectedBook);
        if (diskRaw != null) {
          try {
            const data = (JSON.parse(diskRaw) as TafseerPayloadData) || [];
            if (!isActive || controller.signal.aborted) return;
            cacheRef.current[selectedBook] = data;
            setTafseerData(data);
            setCacheVersion((v) => v + 1);
            return;
          } catch {
            // Corrupt JSON on disk — fall through to network fetch.
          }
        }

        const { bytes, text } = await fetchTafseerPayload(
          selectedBook,
          controller.signal,
        );
        const data = (JSON.parse(text) as TafseerPayloadData) || [];
        if (!isActive || controller.signal.aborted) return;

        cacheRef.current[selectedBook] = data;
        setTafseerData(data);
        setCacheVersion((v) => v + 1);

        // Defer disk write so the UI renders immediately.
        persistTimer = setTimeout(() => {
          void persistTafseerBytes(selectedBook, bytes).catch(() => undefined);
        }, 150);
      } catch (err) {
        if (!isActive || controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'تعذّر تحميل التفسير');
        setTafseerData(null);
      } finally {
        if (isActive && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadTafseer();

    return () => {
      isActive = false;
      controller.abort();
      if (persistTimer) clearTimeout(persistTimer);
    };
  }, [selectedBook, surah, aya, retryTick]);

  const displayedParagraphs = useMemo(() => {
    if (!tafseerData) return [];

    if (selectedBook === 'quran-words' && !Array.isArray(tafseerData)) {
      const entry = selectQuranWordsEntry(
        tafseerData,
        surah,
        aya,
        wordPosition,
        activeMode,
      );
      return entry?.paragraphs ?? ['لا يوجد تفسير.'];
    }

    if (Array.isArray(tafseerData)) {
      const ayaEntry = tafseerData.find(
        (t) => t.sura === surah && t.aya === aya,
      );
      const baseParagraphs = parseTafseerParagraphs(ayaEntry?.text);
      if (activeMode === 'word') {
        return extractWordParagraphs(baseParagraphs, wordText);
      }
      return baseParagraphs;
    }

    return ['لا يوجد تفسير.'];
  }, [
    activeMode,
    aya,
    selectedBook,
    surah,
    tafseerData,
    wordPosition,
    wordText,
  ]);

  const logicalAya = countBesmalAya ? aya : Math.max(1, aya - 1);
  const sourceAttribution = TAFSEER_SOURCE[selectedBook];

  const handleSelectBook = (key: TafseerKey) => {
    if (activeMode === 'word') {
      setWordBookRaw(key);
    } else {
      setAyahBookRaw(key);
    }
    setBooksExpanded(false);
  };

  const handleModeChange = (nextMode: TafseerMode) => {
    setModeOverride(nextMode);
    setPersistedMode(nextMode);
    setBooksExpanded(false);
  };

  const handlePlayFromAyah = () => {
    setAudioTargetAyah({
      surah,
      aya,
      wordPosition:
        activeMode === 'word' && wordPosition && wordPosition > 0
          ? wordPosition
          : undefined,
      requestId: Date.now(),
    });
    setAudioPlayerVisible(true);
    onRequestClose?.();
  };

  return (
    <ThemedView
      style={[styles.container, opacity !== undefined ? { opacity } : {}]}
    >
      <View style={[styles.headerRow, { borderBottomColor: hairlineColor }]}>
        <ThemedText style={styles.title}>
          {surahName} · الآية {logicalAya}
        </ThemedText>

        <Pressable
          onPress={handlePlayFromAyah}
          style={({ pressed }) => [
            styles.playAyahBtn,
            {
              borderColor: hairlineColor,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="تشغيل التلاوة من هذه الآية"
        >
          <PlayCircleIcon size={18} color={primaryColor} />
          <ThemedText style={[styles.playAyahText, { color: primaryColor }]}>
            استماع
          </ThemedText>
        </Pressable>
      </View>

      {canShowWordMode ? (
        <View
          style={[
            styles.modeRow,
            {
              borderColor: hairlineColor,
              backgroundColor: cardColor,
            },
          ]}
          accessibilityRole="tablist"
        >
          {(['word', 'ayah'] as const).map((modeOption) => {
            const active = activeMode === modeOption;
            return (
              <Pressable
                key={modeOption}
                onPress={() => handleModeChange(modeOption)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[
                  styles.modeBtn,
                  active && {
                    backgroundColor: primaryColor + '16',
                    borderColor: primaryColor + '55',
                  },
                ]}
              >
                <ThemedText
                  style={[
                    styles.modeLabel,
                    { color: active ? primaryColor : iconColor },
                  ]}
                >
                  {modeOption === 'word' ? 'تفسير الكلمة' : 'تفسير الآية'}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View style={styles.bookSelectorWrap}>
        <Pressable
          onPress={() => setBooksExpanded((prev) => !prev)}
          accessibilityRole="button"
          accessibilityState={{ expanded: booksExpanded }}
          accessibilityLabel={`كتاب التفسير الحالي: ${TAFSEER_ARABIC_LABEL[selectedBook]}`}
          style={({ pressed }) => [
            styles.bookTrigger,
            {
              backgroundColor: cardColor,
              borderColor: hairlineColor,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <View style={styles.bookTriggerLeading}>
            <ThemedText style={[styles.bookTriggerLabel, { color: textColor }]}>
              {TAFSEER_ARABIC_LABEL[selectedBook]}
            </ThemedText>
            {tafseerIsDownloaded(selectedBook) ? (
              <CheckCircleIcon size={14} weight="fill" color={primaryColor} />
            ) : null}
          </View>
          <View style={styles.bookTriggerTrailing}>
            <ThemedText style={[styles.bookTriggerHint, { color: iconColor }]}>
              تغيير الكتاب
            </ThemedText>
            {booksExpanded ? (
              <CaretUpIcon size={16} color={iconColor} />
            ) : (
              <CaretDownIcon size={16} color={iconColor} />
            )}
          </View>
        </Pressable>

        {booksExpanded ? (
          <View style={styles.bookWrapGrid}>
            {bookList.map((bookKey) => {
              const isSelected = bookKey === selectedBook;
              const cachedData = cacheRef.current[bookKey];
              const isDisabled =
                Array.isArray(cachedData) &&
                hasNoTafseerContent({
                  tafseerData: cachedData,
                  surah,
                  aya,
                });
              const isDownloaded = tafseerIsDownloaded(bookKey);

              return (
                <Pressable
                  key={bookKey}
                  disabled={isDisabled}
                  onPress={() => handleSelectBook(bookKey)}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: isSelected,
                    disabled: isDisabled,
                  }}
                  style={({ pressed }) => [
                    styles.bookOption,
                    {
                      borderColor: isSelected ? primaryColor : hairlineColor,
                      backgroundColor: isSelected
                        ? primaryColor + '12'
                        : 'transparent',
                      opacity: isDisabled ? 0.45 : pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.bookOptionLabel,
                      { color: isSelected ? primaryColor : textColor },
                      isDisabled && styles.disabledBookText,
                    ]}
                  >
                    {TAFSEER_ARABIC_LABEL[bookKey]}
                  </ThemedText>
                  {isDownloaded ? (
                    <CheckCircleIcon
                      size={12}
                      weight="fill"
                      color={primaryColor}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      {activeMode === 'word' && wordText ? (
        <View
          style={[styles.wordHeaderBox, { borderBottomColor: hairlineColor }]}
        >
          <ThemedText style={[styles.selectedWordText, { color: textColor }]}>
            {wordText}
          </ThemedText>
          {sourceAttribution ? (
            <ThemedText style={[styles.sourceText, { color: iconColor }]}>
              {sourceAttribution}
            </ThemedText>
          ) : null}
        </View>
      ) : sourceAttribution ? (
        <ThemedText style={[styles.sourceText, { color: iconColor }]}>
          {sourceAttribution}
        </ThemedText>
      ) : null}

      {loading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={tintColor} />
          <ThemedText style={[styles.loadingHint, { color: iconColor }]}>
            جارٍ تحميل {TAFSEER_ARABIC_LABEL[selectedBook]}...
          </ThemedText>
        </View>
      ) : error && !tafseerData ? (
        <ThemedView
          style={[
            styles.notDownloadedCard,
            {
              backgroundColor: cardColor,
              borderColor: hairlineColor,
            },
          ]}
        >
          <CloudSlashIcon size={28} color={primaryColor} />
          <ThemedText type="defaultSemiBold" style={styles.errorTitle}>
            تعذّر تحميل التفسير
          </ThemedText>
          <ThemedText style={[styles.errorSubtitle, { color: iconColor }]}>
            تحقق من اتصال الإنترنت أو افتح التنزيلات لحفظ الكتاب دون اتصال.
          </ThemedText>
          <ThemedText style={[styles.errorDetail, { color: iconColor }]}>
            {error}
          </ThemedText>

          <View style={styles.errorActionsRow}>
            <ThemedButton
              inline
              variant="primary"
              style={styles.errorActionBtn}
              onPress={() => setRetryTick((t) => t + 1)}
              accessibilityLabel="إعادة المحاولة"
            >
              <ArrowClockwiseIcon size={16} color="#ffffff" />
              {'إعادة المحاولة'}
            </ThemedButton>

            <ThemedButton
              inline
              variant="outlined-primary"
              style={styles.errorActionBtn}
              onPress={() => {
                onRequestClose?.();
                router.push('/downloads');
              }}
              accessibilityLabel="التنزيلات"
            >
              <DownloadSimpleIcon size={16} color={primaryColor} />
              {'التنزيلات'}
            </ThemedButton>
          </View>
        </ThemedView>
      ) : tafseerData ? (
        <View style={styles.tafseerBody}>
          {displayedParagraphs.map((paragraph, idx) => (
            <ThemedText
              key={idx}
              style={[styles.tafseerParagraph, { color: textColor }]}
            >
              {paragraph}
            </ThemedText>
          ))}
        </View>
      ) : (
        <ThemedText style={{ textAlign: 'center', padding: 20 }}>
          لا يوجد تفسير لهذه الآية
        </ThemedText>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: '100%',
    backgroundColor: 'transparent',
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Amiri_400Regular',
    includeFontPadding: false,
    textAlign: 'left',
    flex: 1,
  },
  playAyahBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  playAyahText: {
    fontSize: 12,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  modeRow: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 3,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeLabel: {
    fontSize: 13,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  bookSelectorWrap: {
    gap: 8,
  },
  bookTrigger: {
    minHeight: 42,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bookTriggerLeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  bookTriggerLabel: {
    fontSize: 14,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  bookTriggerTrailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bookTriggerHint: {
    fontSize: 12,
    fontFamily: 'Tajawal_400Regular',
    includeFontPadding: false,
  },
  bookWrapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 2,
  },
  bookOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  bookOptionLabel: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  disabledBookText: {
    textDecorationLine: 'line-through',
  },
  wordHeaderBox: {
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },
  selectedWordText: {
    fontSize: 28,
    lineHeight: 44,
    fontFamily: 'Amiri_400Regular',
    textAlign: 'left',
  },
  sourceText: {
    fontSize: 11,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
  tafseerBody: {
    width: '100%',
    paddingVertical: 4,
    gap: 10,
  },
  tafseerParagraph: {
    width: '100%',
    fontFamily: 'Tajawal_400Regular',
    fontSize: 16,
    lineHeight: 28,
    textAlign: 'justify',
    writingDirection: 'rtl',
  },
  loadingState: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingHint: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  notDownloadedCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 18,
    marginTop: 8,
    alignItems: 'center',
    gap: 6,
  },
  errorTitle: {
    textAlign: 'center',
    fontSize: 16,
    marginTop: 4,
  },
  errorSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    fontFamily: 'Tajawal_400Regular',
  },
  errorDetail: {
    fontSize: 11,
    opacity: 0.65,
    textAlign: 'center',
    marginBottom: 8,
  },
  errorActionsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    marginTop: 6,
  },
  errorActionBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
});
