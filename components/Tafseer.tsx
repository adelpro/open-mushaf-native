import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { useRouter } from 'expo-router';
import { useAtom } from 'jotai/react';
import {
  ArrowClockwiseIcon,
  CheckCircleIcon,
  CloudSlashIcon,
  DownloadSimpleIcon,
} from 'phosphor-react-native';

import {
  DEFAULT_TAFSEER,
  fetchTafseerPayload,
  TAFSEER_ARABIC_LABEL,
  TafseerKey,
  TAFSEERS_LIST,
} from '@/constants/TafseerCdn';
import {
  hasNoTafseerContent,
  useColors,
  useDownloadStatus,
  useQuranMetadata,
  useTafseerParagraphs,
} from '@/hooks';
import { tafseerTab } from '@/jotai/atoms';
import { TafseerAya } from '@/types';
import { persistTafseerBytes, readTafseerFromDisk } from '@/utils/downloads';

import { ThemedButton } from './ThemedButton';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

const TAB_KEYS = [...TAFSEERS_LIST];

type Props = {
  aya: number;
  surah: number;
  opacity?: number;
  onRequestClose?: () => void;
};

export function Tafseer({ aya, surah, opacity = 1, onRequestClose }: Props) {
  const { tintColor, textColor, primaryColor, cardColor, iconColor } =
    useColors();
  const { surahData, specsData } = useQuranMetadata();
  const { countBesmalAya } = specsData ?? {};
  const router = useRouter();
  const { tafseerIsDownloaded } = useDownloadStatus();

  const [surahName, setSurahName] = useState<string>('');
  const [selectedTabRaw, setSelectedTab] = useAtom(tafseerTab);
  const selectedTab: TafseerKey =
    selectedTabRaw in TAFSEER_ARABIC_LABEL ? selectedTabRaw : DEFAULT_TAFSEER;

  const cacheRef = useRef<Partial<Record<TafseerKey, TafseerAya[]>>>({});
  const [tafseerData, setTafseerData] = useState<TafseerAya[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState<number>(0);
  const [, setCacheVersion] = useState<number>(0);

  useEffect(() => {
    const currentSurah = surahData.find((s) => s.number === surah);
    setSurahName(currentSurah?.name ?? '');
  }, [surah, surahData]);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;
    let persistTimer: ReturnType<typeof setTimeout> | undefined;

    const loadTafseer = async () => {
      const cached = cacheRef.current[selectedTab];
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
        const diskRaw = await readTafseerFromDisk(selectedTab);
        if (diskRaw != null) {
          try {
            const data = (JSON.parse(diskRaw) as TafseerAya[]) || [];
            if (!isActive || controller.signal.aborted) return;
            cacheRef.current[selectedTab] = data;
            setTafseerData(data);
            setCacheVersion((v) => v + 1);
            return;
          } catch {
            // Corrupt JSON on disk — fall through to network fetch.
          }
        }

        const { bytes, text } = await fetchTafseerPayload(
          selectedTab,
          controller.signal,
        );
        const data = (JSON.parse(text) as TafseerAya[]) || [];
        if (!isActive || controller.signal.aborted) return;

        cacheRef.current[selectedTab] = data;
        setTafseerData(data);
        setCacheVersion((v) => v + 1);

        // Defer disk write so the UI renders immediately (zero re-compression if already .gz).
        persistTimer = setTimeout(() => {
          void persistTafseerBytes(selectedTab, bytes).catch(() => undefined);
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
  }, [selectedTab, surah, aya, retryTick]);

  const tafseerParagraphs = useTafseerParagraphs({
    tafseerData,
    surah,
    aya,
  });

  const logicalAya = countBesmalAya ? aya : Math.max(1, aya - 1);

  return (
    <ThemedView
      style={[styles.container, opacity !== undefined ? { opacity } : {}]}
    >
      <ThemedText style={[styles.title, { backgroundColor: 'transparent' }]}>
        {surahName} - الآية {logicalAya}
      </ThemedText>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsContent}
        style={styles.tabsScroll}
      >
        {TAB_KEYS.map((tabKey) => {
          const isSelected = tabKey === selectedTab;
          const cachedData = cacheRef.current[tabKey];
          const hasContent =
            cachedData !== undefined
              ? !hasNoTafseerContent({
                  tafseerData: cachedData,
                  surah,
                  aya,
                })
              : true;

          const isDisabled = !hasContent && cachedData !== undefined;
          const isDownloaded = tafseerIsDownloaded(tabKey);

          return (
            <Pressable
              key={tabKey}
              style={({ pressed }) => [
                styles.tabPill,
                isSelected
                  ? {
                      backgroundColor: primaryColor,
                      borderColor: primaryColor,
                    }
                  : {
                      backgroundColor: cardColor,
                      borderColor: textColor + '22',
                    },
                isDisabled && styles.disabledTab,
                pressed && !isDisabled && { opacity: 0.75 },
              ]}
              onPress={() => setSelectedTab(tabKey)}
              accessibilityLabel={`${TAFSEER_ARABIC_LABEL[tabKey]} tab for Surah ${surahName}, Aya ${aya}`}
              accessibilityHint={`Tap to see the tafseer for Surah ${surahName}, Aya ${aya} from ${TAFSEER_ARABIC_LABEL[tabKey]}`}
              accessibilityRole="tab"
              accessibilityState={{
                selected: isSelected,
                disabled: isDisabled,
              }}
              disabled={isDisabled}
            >
              <ThemedText
                numberOfLines={1}
                style={[
                  styles.tabLabel,
                  { color: isSelected ? '#ffffff' : textColor },
                  isDisabled && styles.disabledTabText,
                ]}
              >
                {TAFSEER_ARABIC_LABEL[tabKey]}
              </ThemedText>
              {isDownloaded ? (
                <CheckCircleIcon
                  size={13}
                  weight="fill"
                  color={isSelected ? '#ffffff' : primaryColor}
                />
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>

      {loading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={tintColor} />
          <ThemedText style={[styles.loadingHint, { color: iconColor }]}>
            جارٍ تحميل {TAFSEER_ARABIC_LABEL[selectedTab]}...
          </ThemedText>
        </View>
      ) : error && !tafseerData ? (
        <ThemedView
          style={[
            styles.notDownloadedCard,
            {
              backgroundColor: cardColor,
              borderColor: iconColor + '33',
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
          {tafseerParagraphs.map((paragraph, idx) => (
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
    padding: 5,
  },
  title: {
    fontSize: 18,
    padding: 8,
    fontFamily: 'Amiri_400Regular',
    includeFontPadding: false,
    textAlign: 'left',
  },
  tafseerBody: {
    width: '100%',
    paddingHorizontal: 10,
    paddingVertical: 6,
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
  tabsScroll: {
    flexGrow: 0,
    marginBottom: 12,
  },
  tabsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
  },
  tabPill: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  tabLabel: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  disabledTab: {
    opacity: 0.45,
  },
  disabledTabText: {
    textDecorationLine: 'line-through',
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
    marginTop: 12,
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
