import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { useRouter } from 'expo-router';
import { useAtom, useSetAtom } from 'jotai/react';
import {
  CheckCircleIcon,
  CloudSlashIcon,
  DownloadSimpleIcon,
  PlayIcon,
} from 'phosphor-react-native';
import HTMLView from 'react-native-htmlview';

import {
  DEFAULT_TAFSEER,
  quranTafseerUrl,
  TAFSEER_ARABIC_LABEL,
  TafseerKey,
  TAFSEERS_LIST,
} from '@/constants/TafseerCdn';
import {
  hasNoTafseerContent,
  useColors,
  useDownloadStatus,
  useQuranMetadata,
  useTafseerContent,
} from '@/hooks';
import { audioPlayerVisible, audioTargetAyah, tafseerTab } from '@/jotai/atoms';
import { TafseerAya } from '@/types';
import { persistTafseer, readTafseerFromDisk } from '@/utils/downloads';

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
  const { tintColor, textColor, primaryColor } = useColors();
  const { surahData, specsData } = useQuranMetadata();
  const { countBesmalAya } = specsData ?? {};
  const router = useRouter();
  const { tafseerIsDownloaded } = useDownloadStatus();
  const setAudioPlayerVisible = useSetAtom(audioPlayerVisible);
  const setAudioTargetAyah = useSetAtom(audioTargetAyah);

  const [surahName, setSurahName] = useState<string>('');
  const [selectedTabRaw, setSelectedTab] = useAtom(tafseerTab);
  const selectedTab: TafseerKey =
    selectedTabRaw in TAFSEER_ARABIC_LABEL ? selectedTabRaw : DEFAULT_TAFSEER;

  const [tafseerData, setTafseerData] = useState<TafseerAya[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [cache, setCache] = useState<Record<TafseerKey, TafseerAya[] | null>>(
    {} as Record<TafseerKey, TafseerAya[] | null>,
  );

  useEffect(() => {
    const currentSurah = surahData.find((s) => s.number === surah);
    setSurahName(currentSurah?.name ?? '');
  }, [surah, surahData]);

  useEffect(() => {
    let isActive = true;

    const fetchTafseer = async () => {
      if (cache[selectedTab] !== undefined) {
        setTafseerData(cache[selectedTab]);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        // Check offline store (native filesystem or web Cache API) first.
        const diskRaw = await readTafseerFromDisk(selectedTab);
        if (diskRaw != null) {
          try {
            const data = (JSON.parse(diskRaw) as TafseerAya[]) || [];
            if (!isActive) return;
            setTafseerData(data);
            setCache((prev) => ({ ...prev, [selectedTab]: data }));
            return;
          } catch {
            // Corrupt JSON on disk — fall through to CDN fetch.
          }
        }

        const url = quranTafseerUrl(selectedTab);
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const rawText = await response.text();
        const data = (JSON.parse(rawText) as TafseerAya[]) || [];
        if (!isActive) return;
        setTafseerData(data);
        setCache((prev) => ({ ...prev, [selectedTab]: data }));

        // Best-effort download-as-you-use persistence.
        try {
          await persistTafseer(selectedTab, rawText);
        } catch {
          // Ignore cache write/quota failures during live reading.
        }
      } catch (err) {
        if (!isActive) return;
        setError(err instanceof Error ? err.message : 'فشل تحميل التفسير');
        setTafseerData(null);
      } finally {
        if (isActive) setLoading(false);
      }
    };

    void fetchTafseer();

    return () => {
      isActive = false;
    };
  }, [selectedTab, surah, aya, cache]);

  const formattedTafseerHtml = useTafseerContent({
    tafseerData,
    surah,
    aya,
  });

  return (
    <ThemedView
      style={[styles.container, opacity !== undefined ? { opacity } : {}]}
    >
      <ThemedView
        style={[styles.headerRow, { backgroundColor: 'transparent' }]}
      >
        <ThemedText style={[styles.title, { backgroundColor: 'transparent' }]}>
          {surahName} - الآية {countBesmalAya ? aya : aya - 1}
        </ThemedText>
        <Pressable
          onPress={() => {
            const logicalAya = countBesmalAya ? aya : Math.max(1, aya - 1);
            setAudioTargetAyah({ surah, aya: logicalAya });
            setAudioPlayerVisible(true);
            onRequestClose?.();
          }}
          style={({ pressed }) => [
            styles.listenButton,
            {
              borderColor: primaryColor + '55',
              backgroundColor: primaryColor + '15',
              opacity: pressed ? 0.7 : 1,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="استماع للآية"
        >
          <PlayIcon size={14} weight="fill" color={primaryColor} />
          <ThemedText
            style={[styles.listenButtonLabel, { color: primaryColor }]}
          >
            استماع
          </ThemedText>
        </Pressable>
      </ThemedView>

      <ThemedView style={[styles.tabs, { backgroundColor: 'transparent' }]}>
        {TAB_KEYS.map((tabKey) => {
          const isSelected = tabKey === selectedTab;
          const hasContent =
            cache[tabKey] !== undefined
              ? !hasNoTafseerContent({
                  tafseerData: cache[tabKey],
                  surah,
                  aya,
                })
              : true;

          const isDisabled = !hasContent && cache[tabKey] !== undefined;
          const isDownloaded = tafseerIsDownloaded(tabKey);

          return (
            <Pressable
              key={tabKey}
              style={[
                styles.tabButton,
                isSelected && styles.activeTab,
                isSelected && { borderColor: tintColor },
                isDisabled && styles.disabledTab,
                { backgroundColor: 'transparent' },
              ]}
              onPress={() => setSelectedTab(tabKey)}
              accessibilityLabel={`${TAFSEER_ARABIC_LABEL[tabKey]} tab for Surah ${surahName}, Aya ${aya}`}
              accessibilityHint={`Tap to see the tafseer for Surah ${surahName}, Aya ${aya} from ${TAFSEER_ARABIC_LABEL[tabKey]}`}
              disabled={isDisabled}
            >
              <ThemedText
                numberOfLines={1}
                style={[
                  { color: tintColor, backgroundColor: 'transparent' },
                  isDisabled && styles.disabledTabText,
                ]}
              >
                {TAFSEER_ARABIC_LABEL[tabKey]}
              </ThemedText>
              {isDownloaded ? (
                <CheckCircleIcon
                  size={12}
                  weight="fill"
                  color={primaryColor}
                  style={styles.tabDownloadedBadge}
                />
              ) : (
                <DownloadSimpleIcon
                  size={12}
                  color={tintColor + '88'}
                  style={styles.tabDownloadedBadge}
                />
              )}
            </Pressable>
          );
        })}
      </ThemedView>

      {loading ? (
        <ActivityIndicator size="large" color={tintColor} />
      ) : error && !tafseerData ? (
        <ThemedView
          style={[styles.notDownloadedCard, { borderColor: tintColor + '44' }]}
        >
          <CloudSlashIcon
            size={28}
            color={primaryColor}
            style={{ marginBottom: 6 }}
          />
          <ThemedText type="defaultSemiBold" style={{ textAlign: 'center' }}>
            تعذّر تحميل التفسير دون اتصال
          </ThemedText>
          <ThemedText
            style={{
              fontSize: 12,
              opacity: 0.6,
              textAlign: 'center',
              marginTop: 6,
              marginBottom: 12,
            }}
          >
            {error}
          </ThemedText>
          <Pressable
            onPress={() => router.push('/downloads')}
            style={({ pressed }) => [
              styles.notDownloadedCta,
              {
                backgroundColor: primaryColor + '15',
                borderColor: primaryColor + '55',
                opacity: pressed ? 0.7 : 1,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="افتح صفحة التنزيلات"
          >
            <DownloadSimpleIcon size={16} color={primaryColor} />
            <ThemedText
              style={[styles.notDownloadedCtaLabel, { color: primaryColor }]}
            >
              افتح التنزيلات
            </ThemedText>
          </Pressable>
        </ThemedView>
      ) : tafseerData ? (
        <ThemedView style={{ flex: 1 }}>
          <HTMLView
            value={formattedTafseerHtml}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 5,
              backgroundColor: 'transparent',
            }}
            stylesheet={{
              div: {
                color: textColor,
                fontFamily: 'Tajawal_400Regular',
                fontSize: 16,
                lineHeight: 24,
                backgroundColor: 'transparent',
              },
              p: {
                color: textColor,
                fontFamily: 'Tajawal_400Regular',
                fontSize: 16,
                lineHeight: 24,
                flexDirection: 'row',
                backgroundColor: 'transparent',
              },
            }}
            addLineBreaks={false}
          />
        </ThemedView>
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
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 8,
  },
  listenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  listenButtonLabel: {
    fontSize: 13,
    fontFamily: 'Tajawal_700Bold',
  },
  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  tabButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 1,
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  disabledTab: {
    opacity: 0.5,
  },
  disabledTabText: {
    textDecorationLine: 'line-through',
  },
  tabDownloadedBadge: {
    marginHorizontal: 3,
  },
  notDownloadedCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    alignItems: 'center',
  },
  notDownloadedCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    alignSelf: 'center',
  },
  notDownloadedCtaLabel: {
    fontSize: 14,
    fontFamily: 'Tajawal_500Medium',
  },
});
