import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { useRouter } from 'expo-router';
import { useAtom } from 'jotai/react';
import {
  ArrowClockwiseIcon,
  BookBookmarkIcon,
  BookOpenTextIcon,
  CaretDownIcon,
  CaretUpIcon,
  CheckCircleIcon,
  CloudSlashIcon,
  DownloadSimpleIcon,
  InfoIcon,
  TextAaIcon,
} from 'phosphor-react-native';

import {
  AYAH_TAFSEERS_LIST,
  DEFAULT_TAFSEER,
  DEFAULT_WORD_TAFSEER,
  fetchTafseerPayload,
  TAFSEER_ARABIC_LABEL,
  TafseerKey,
  WORD_TAFSEERS_LIST,
} from '@/constants/TafseerCdn';
import {
  extractWordParagraphs,
  hasNoTafseerContent,
  parseTafseerParagraphs,
  selectQuranWordsEntry,
  useAppColorScheme,
  useColors,
  useDownloadStatus,
  useQuranMetadata,
  type WordTafseerMap,
} from '@/hooks';
import {
  tafseerMode,
  type TafseerMode,
  tafseerTab,
  wordTafseerTab,
} from '@/jotai/atoms';
import { TafseerAya } from '@/types';
import { persistTafseerBytes, readTafseerFromDisk } from '@/utils/downloads';

import { SurahInfoContent } from './SurahInfoSheet';
import { ThemedButton } from './ThemedButton';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

type TafseerPayloadData = TafseerAya[] | WordTafseerMap;
type PanelTab = TafseerMode | 'surah';

type Props = {
  aya: number;
  surah: number;
  wordText?: string;
  wordPosition?: number | null;
  charType?: string;
  onRequestClose?: () => void;
};

export function Tafseer({
  aya,
  surah,
  wordText,
  wordPosition,
  charType,
  onRequestClose,
}: Props) {
  const colorScheme = useAppColorScheme();
  const isDark = colorScheme === 'dark';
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

  const [persistedMode, setPersistedMode] = useAtom(tafseerMode);
  const [ayahBookRaw, setAyahBookRaw] = useAtom(tafseerTab);
  const [wordBookRaw, setWordBookRaw] = useAtom(wordTafseerTab);

  const [modeOverride, setModeOverride] = useState<PanelTab | null>(null);
  const [booksExpanded, setBooksExpanded] = useState(false);

  const canShowWordMode = Boolean(wordText && charType !== 'end');
  const activeTab: PanelTab = (() => {
    if (modeOverride === 'surah') return 'surah';
    if (canShowWordMode) {
      return modeOverride ?? persistedMode;
    }
    return 'ayah';
  })();
  const isSurahTab = activeTab === 'surah';
  const activeMode: TafseerMode = activeTab === 'word' ? 'word' : 'ayah';
  const visibleTabs: readonly PanelTab[] = canShowWordMode
    ? ['word', 'ayah', 'surah']
    : ['ayah', 'surah'];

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

  const handleSelectBook = (key: TafseerKey) => {
    if (activeMode === 'word') {
      setWordBookRaw(key);
    } else {
      setAyahBookRaw(key);
    }
    setBooksExpanded(false);
  };

  const handleTabChange = (nextTab: PanelTab) => {
    setModeOverride(nextTab);
    if (nextTab === 'word' || nextTab === 'ayah') {
      setPersistedMode(nextTab);
    }
    setBooksExpanded(false);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.headerRow, { borderBottomColor: hairlineColor }]}>
        <ThemedText style={styles.title} numberOfLines={1}>
          {surahName}
        </ThemedText>
        <View
          style={[styles.ayahBadge, { backgroundColor: primaryColor + '16' }]}
        >
          <ThemedText style={[styles.ayahBadgeText, { color: primaryColor }]}>
            الآية {logicalAya}
          </ThemedText>
        </View>
      </View>

      <View
        style={[
          styles.modeRow,
          {
            backgroundColor: isDark
              ? 'rgba(255,255,255,0.07)'
              : 'rgba(0,0,0,0.05)',
          },
        ]}
        accessibilityRole="tablist"
      >
        {visibleTabs.map((tabOption) => {
          const active = activeTab === tabOption;
          const TabIcon =
            tabOption === 'word'
              ? TextAaIcon
              : tabOption === 'surah'
                ? InfoIcon
                : BookOpenTextIcon;
          const label =
            tabOption === 'word'
              ? 'الكلمة'
              : tabOption === 'surah'
                ? 'عن السورة'
                : 'الآية';
          return (
            <Pressable
              key={tabOption}
              onPress={() => handleTabChange(tabOption)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [
                styles.modeBtn,
                active && [
                  styles.modeBtnActive,
                  {
                    backgroundColor: cardColor,
                    borderColor: isDark
                      ? 'rgba(255,255,255,0.10)'
                      : 'rgba(0,0,0,0.05)',
                    shadowOpacity: isDark ? 0.25 : 0.08,
                  },
                ],
                pressed && !active && { opacity: 0.72 },
              ]}
            >
              <TabIcon
                size={16}
                weight={
                  active ? (tabOption === 'word' ? 'bold' : 'fill') : 'regular'
                }
                color={active ? primaryColor : iconColor}
              />
              <ThemedText
                numberOfLines={1}
                style={[
                  styles.modeLabel,
                  active ? styles.modeLabelActive : styles.modeLabelInactive,
                  { color: active ? primaryColor : iconColor },
                ]}
              >
                {label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      {isSurahTab ? (
        <SurahInfoContent surahNumber={surah} embedded />
      ) : (
        <>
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
                <View
                  style={[
                    styles.bookIconBadge,
                    { backgroundColor: primaryColor + '14' },
                  ]}
                >
                  <BookBookmarkIcon size={18} color={primaryColor} />
                </View>
                <ThemedText
                  style={[styles.bookTriggerLabel, { color: textColor }]}
                  numberOfLines={1}
                >
                  {TAFSEER_ARABIC_LABEL[selectedBook]}
                </ThemedText>
                {tafseerIsDownloaded(selectedBook) ? (
                  <CheckCircleIcon
                    size={14}
                    weight="fill"
                    color={primaryColor}
                  />
                ) : null}
              </View>
              <View
                style={[
                  styles.bookTriggerPill,
                  {
                    backgroundColor: isDark
                      ? 'rgba(255,255,255,0.06)'
                      : 'rgba(0,0,0,0.045)',
                  },
                ]}
              >
                <ThemedText
                  style={[styles.bookTriggerHint, { color: iconColor }]}
                >
                  تغيير
                </ThemedText>
                {booksExpanded ? (
                  <CaretUpIcon size={14} color={iconColor} />
                ) : (
                  <CaretDownIcon size={14} color={iconColor} />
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
                          borderColor: isSelected
                            ? primaryColor
                            : hairlineColor,
                          borderWidth: isSelected ? 1.5 : 1,
                          backgroundColor: isSelected
                            ? primaryColor + '14'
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
              style={[
                styles.wordHeaderBox,
                {
                  backgroundColor: isDark
                    ? primaryColor + '14'
                    : primaryColor + '0A',
                  borderColor: primaryColor + '28',
                },
              ]}
            >
              <ThemedText style={[styles.wordEyebrow, { color: primaryColor }]}>
                الكلمة المختارة
              </ThemedText>
              <ThemedText
                style={[styles.selectedWordText, { color: textColor }]}
              >
                {wordText}
              </ThemedText>
            </View>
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
        </>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: '100%',
    backgroundColor: 'transparent',
    paddingHorizontal: 4,
    paddingVertical: 8,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  title: {
    fontSize: 22,
    lineHeight: 34,
    fontFamily: 'Amiri_400Regular',
    includeFontPadding: false,
    textAlign: 'left',
    flex: 1,
  },
  ayahBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ayahBadgeText: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  modeRow: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 4,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  modeBtnActive: {
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  modeLabel: {
    fontSize: 14,
    lineHeight: 20,
    includeFontPadding: false,
  },
  modeLabelActive: {
    fontFamily: 'Tajawal_700Bold',
  },
  modeLabelInactive: {
    fontFamily: 'Tajawal_500Medium',
  },
  bookSelectorWrap: {
    gap: 10,
  },
  bookTrigger: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  bookTriggerLeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  bookIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookTriggerLabel: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
    flexShrink: 1,
  },
  bookTriggerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  bookTriggerHint: {
    fontSize: 12,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  bookWrapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingTop: 4,
  },
  bookOption: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  bookOptionLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  disabledBookText: {
    textDecorationLine: 'line-through',
  },
  wordHeaderBox: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  wordEyebrow: {
    fontSize: 11,
    lineHeight: 16,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  selectedWordText: {
    fontSize: 30,
    lineHeight: 50,
    fontFamily: 'Amiri_400Regular',
    textAlign: 'center',
  },
  tafseerBody: {
    width: '100%',
    paddingVertical: 4,
    gap: 12,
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
    gap: 12,
  },
  loadingHint: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  notDownloadedCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 24,
    marginTop: 8,
    alignItems: 'center',
    gap: 12,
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
    marginBottom: 4,
  },
  errorActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    justifyContent: 'center',
    gap: 12,
    width: '100%',
    marginTop: 8,
  },
  errorActionBtn: {
    flex: 1,
    minWidth: 130,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
});
