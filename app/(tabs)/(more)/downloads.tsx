import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import {
  Stack,
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from 'expo-router';
import { useAtom } from 'jotai/react';

import { Seo, ThemedButton, ThemedText, ThemedView } from '@/components';
import {
  CaretDownIcon,
  CaretUpIcon,
  DownloadSimpleIcon,
  TrashIcon,
  XCircleIcon,
} from '@/components/icons';
import {
  TAFSEER_ARABIC_LABEL,
  TafseerKey,
  TAFSEERS_LIST,
} from '@/constants/TafseerCdn';
import { useNotification } from '@/Context/NotificationProvider';
import { useColors, useDownloadProgress, useTafseerDownload } from '@/hooks';
import { downloadedTafseers, firstLaunchSeenDownloads } from '@/jotai/atoms';
import {
  clearAudioCache,
  deleteTafseer,
  formatBytes,
  getAudioCacheSizeBytes,
  getStorageSnapshot,
  getTafseerFileSizeBytes,
  isTafseerCached,
} from '@/utils/downloads';
import { resourceKeyOf } from '@/utils/downloads/types';

const TAFSEER_KEYS = [...TAFSEERS_LIST];

interface TafseerRow {
  key: TafseerKey;
  cached: boolean;
  bytes: number;
}

type RowStatus = 'downloading' | 'done' | 'pending';

const STATUS_RANK: Record<RowStatus, number> = {
  downloading: 0,
  done: 1,
  pending: 2,
};

function sortByStatus<T extends { status: RowStatus }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status],
  );
}

function confirmAction(title: string, message: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (
      typeof window !== 'undefined' &&
      window.confirm(`${title}\n${message}`)
    ) {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'إلغاء', style: 'cancel' },
    { text: 'حذف', style: 'destructive', onPress: onConfirm },
  ]);
}

function CollapsibleSection({
  title,
  totalCount,
  downloadedCount,
  expanded,
  onToggle,
  children,
}: {
  title: string;
  totalCount: number;
  downloadedCount: number;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <>
      <Pressable
        onPress={onToggle}
        style={styles.sectionHeader}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${title} ${expanded ? 'مطوية' : 'مفتوحة'}`}
      >
        <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
          {title}
        </ThemedText>
        <View style={styles.sectionHeaderMeta}>
          <ThemedText style={styles.sectionCount}>
            {downloadedCount}/{totalCount}
          </ThemedText>
          {expanded ? (
            <CaretDownIcon size={18} color={'rgba(127,127,127,0.7)'} />
          ) : (
            <CaretUpIcon size={18} color={'rgba(127,127,127,0.7)'} />
          )}
        </View>
      </Pressable>
      {expanded && children}
    </>
  );
}

export default function DownloadsScreen() {
  const router = useRouter();
  const { firstLaunch } = useLocalSearchParams<{ firstLaunch?: string }>();
  const { notify } = useNotification();
  const { primaryColor, dangerColor, cardColor, textColor } = useColors();

  const [downloadedTafseersList, setDownloadedTafseers] =
    useAtom(downloadedTafseers);
  const [firstLaunchSeen, setFirstLaunchSeen] = useAtom(
    firstLaunchSeenDownloads,
  );
  const [dismissedPrompt, setDismissedPrompt] = useState(false);
  const progressMap = useDownloadProgress();

  const { startTafseer, cancel: cancelTafseer } = useTafseerDownload();

  const [tafseerRows, setTafseerRows] = useState<TafseerRow[]>([]);
  const [totalBytes, setTotalBytes] = useState(0);
  const [audioCacheBytes, setAudioCacheBytes] = useState(0);
  const [quotaBytes, setQuotaBytes] = useState<number | null>(null);
  const [busyTafseer, setBusyTafseer] = useState<TafseerKey | null>(null);
  const [tafseerSectionExpanded, setTafseerSectionExpanded] = useState(true);

  const showDismissPrompt =
    !dismissedPrompt && (firstLaunch === '1' || !firstLaunchSeen);

  const handleDismissToReader = useCallback(() => {
    setDismissedPrompt(true);
    setFirstLaunchSeen(true);
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }, [router, setFirstLaunchSeen]);

  const refreshSizes = useCallback(async () => {
    const nextTafseers: TafseerRow[] = await Promise.all(
      TAFSEER_KEYS.map(async (key) => ({
        key,
        cached: await isTafseerCached(key),
        bytes: await getTafseerFileSizeBytes(key),
      })),
    );
    setTafseerRows(nextTafseers);
    const [snap, audioBytes] = await Promise.all([
      getStorageSnapshot(),
      getAudioCacheSizeBytes(),
    ]);
    setAudioCacheBytes(audioBytes);
    setTotalBytes(snap.totalBytes + audioBytes);
    if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
      const storage = (
        navigator as Navigator & {
          storage?: { estimate?: () => Promise<StorageEstimate> };
        }
      ).storage;
      if (storage?.estimate) {
        try {
          const est = await storage.estimate();
          setQuotaBytes(typeof est.quota === 'number' ? est.quota : null);
        } catch {
          // Ignore unavailable quota estimate.
        }
      }
    }
  }, []);

  const quotaFraction =
    quotaBytes && quotaBytes > 0 ? Math.min(1, totalBytes / quotaBytes) : 0;

  useFocusEffect(
    useCallback(() => {
      void refreshSizes();
    }, [refreshSizes]),
  );

  useEffect(() => {
    let anyDone = false;
    for (const key of Object.keys(progressMap)) {
      if (progressMap[key as keyof typeof progressMap]?.status === 'done') {
        anyDone = true;
        break;
      }
    }
    if (anyDone) void refreshSizes();
  }, [progressMap, refreshSizes]);

  const handleTafseerDownload = useCallback(
    async (key: TafseerKey) => {
      setBusyTafseer(key);
      try {
        await startTafseer(key);
        setDownloadedTafseers((prev) =>
          prev.includes(key) ? prev : [...prev, key],
        );
        notify(
          `تم تنزيل ${TAFSEER_ARABIC_LABEL[key]} بنجاح`,
          `dl-tafseer-${key}-done`,
          'success',
        );
      } catch (err) {
        notify(
          err instanceof Error
            ? err.message
            : `فشل تنزيل ${TAFSEER_ARABIC_LABEL[key]} — حاول مرة أخرى`,
          `dl-tafseer-${key}-error`,
          'error',
        );
      } finally {
        setBusyTafseer(null);
        void refreshSizes();
      }
    },
    [startTafseer, setDownloadedTafseers, notify, refreshSizes],
  );

  const handleTafseerCancel = useCallback(() => {
    cancelTafseer();
    setBusyTafseer(null);
    void refreshSizes();
  }, [cancelTafseer, refreshSizes]);

  const handleClearAudioCache = useCallback(() => {
    confirmAction(
      'مسح ذاكرة الصوت',
      'هل تريد حذف ملفات التلاوة المخزنة مؤقتًا؟',
      async () => {
        await clearAudioCache();
        notify('تم مسح ذاكرة الصوت', 'dl-audio-clear', 'neutral');
        void refreshSizes();
      },
    );
  }, [notify, refreshSizes]);

  const handleTafseerDelete = useCallback(
    async (key: TafseerKey) => {
      try {
        await deleteTafseer(key);
        setDownloadedTafseers((prev) => prev.filter((k) => k !== key));
        notify(
          `تم حذف تنزيل ${TAFSEER_ARABIC_LABEL[key]}`,
          `dl-tafseer-${key}-del`,
          'neutral',
        );
      } catch {
        notify('تعذّر الحذف', `dl-tafseer-${key}-del-error`, 'error');
      } finally {
        void refreshSizes();
      }
    },
    [setDownloadedTafseers, notify, refreshSizes],
  );

  return (
    <>
      <Seo
        title="المصحف المفتوح - مبين - التنزيلات"
        description="تنزيل التفاسير للقراءة دون اتصال بالإنترنت"
      />
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'التنزيلات',
        }}
      />
      <ScrollView
        style={{ flex: 1, backgroundColor: cardColor }}
        contentContainerStyle={styles.scroll}
      >
        {showDismissPrompt ? (
          <ThemedView
            style={[
              styles.firstLaunchBanner,
              { borderColor: primaryColor + '55', backgroundColor: cardColor },
            ]}
          >
            <ThemedText type="defaultSemiBold" style={styles.bannerTitle}>
              القراءة دون اتصال بالإنترنت
            </ThemedText>
            <ThemedText style={styles.bannerBody}>
              يبدأ التطبيق دون تفاسير محمّلة مسبقًا. يمكنك تنزيل التفاسير الآن
              للقراءة دون اتصال أو تصفّحها عبر الإنترنت مع الحفظ التلقائي.
            </ThemedText>
            <ThemedButton
              inline
              variant="outlined-primary"
              style={styles.bannerButton}
              onPress={handleDismissToReader}
            >
              {'تخطي الآن (القراءة عبر الإنترنت)'}
            </ThemedButton>
          </ThemedView>
        ) : null}

        <ThemedView
          style={[
            styles.summaryCard,
            { backgroundColor: cardColor, borderColor: textColor + '22' },
          ]}
        >
          <ThemedText type="defaultSemiBold">السعة المستخدمة</ThemedText>
          <ThemedText style={styles.summaryBytes}>
            {formatBytes(totalBytes)}
          </ThemedText>
          {Platform.OS === 'web' && quotaBytes ? (
            <>
              <ThemedText style={styles.summaryMeta}>
                من أصل {formatBytes(quotaBytes)} (
                {Math.round(quotaFraction * 100)}%)
              </ThemedText>
              <View style={styles.summaryBar}>
                <View
                  style={[
                    styles.summaryBarFill,
                    {
                      width: `${quotaFraction * 100}%`,
                      backgroundColor:
                        quotaFraction > 0.9
                          ? '#d23f3f'
                          : quotaFraction > 0.7
                            ? '#d29c3f'
                            : primaryColor,
                    },
                  ]}
                />
              </View>
            </>
          ) : null}
          <ThemedText style={styles.summaryMeta}>
            {downloadedTafseersList.length} تفسير · ذاكرة الصوت:{' '}
            {formatBytes(audioCacheBytes)}
          </ThemedText>
          {audioCacheBytes > 0 ? (
            <View style={{ marginTop: 10 }}>
              <ThemedButton
                inline
                variant="outlined-danger"
                style={styles.bannerButton}
                onPress={handleClearAudioCache}
              >
                {'مسح ذاكرة الصوت'}
              </ThemedButton>
            </View>
          ) : null}
        </ThemedView>

        <CollapsibleSection
          title="التفاسير"
          totalCount={TAFSEER_KEYS.length}
          downloadedCount={downloadedTafseersList.length}
          expanded={tafseerSectionExpanded}
          onToggle={() => setTafseerSectionExpanded((v) => !v)}
        >
          {sortByStatus(
            tafseerRows.map((row) => {
              const tafseerId = resourceKeyOf({
                kind: 'tafseer',
                key: row.key,
              });
              const progress = progressMap[tafseerId];
              const isInProgress =
                busyTafseer === row.key && progress?.status === 'downloading';
              const isDone = row.cached;
              const status: RowStatus = isInProgress
                ? 'downloading'
                : isDone
                  ? 'done'
                  : 'pending';
              return { id: row.key, row, status };
            }),
          ).map(({ row }) => {
            const tafseerId = resourceKeyOf({ kind: 'tafseer', key: row.key });
            const progress = progressMap[tafseerId];
            const isInProgress =
              busyTafseer === row.key && progress?.status === 'downloading';
            return (
              <TafseerCard
                key={row.key}
                row={row}
                isDownloading={isInProgress}
                progress={progress}
                primaryColor={primaryColor}
                dangerColor={dangerColor}
                textColor={textColor}
                onDownload={() => void handleTafseerDownload(row.key)}
                onCancel={handleTafseerCancel}
                onDelete={() =>
                  confirmAction(
                    `حذف ${TAFSEER_ARABIC_LABEL[row.key]}`,
                    'سيتم حذف ملف التفسير من ذاكرة الجهاز. هل تريد المتابعة؟',
                    () => void handleTafseerDelete(row.key),
                  )
                }
              />
            );
          })}

          <ThemedText style={styles.footnote}>
            تنزيل التفسير يجعله متاحًا دون اتصال عند الضغط المطوّل على أي آية.
          </ThemedText>
        </CollapsibleSection>
      </ScrollView>
    </>
  );
}

type ActionChipIcon = 'cancel' | 'delete' | 'download';

function ActionChip({
  iconName,
  iconColor,
  label,
  onPress,
  disabled,
}: {
  iconName: ActionChipIcon;
  iconColor: string;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.chip, disabled && { opacity: 0.4 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {iconName === 'cancel' ? (
        <XCircleIcon size={18} color={iconColor} />
      ) : iconName === 'delete' ? (
        <TrashIcon size={18} color={iconColor} />
      ) : (
        <DownloadSimpleIcon size={18} color={iconColor} />
      )}
      <ThemedText style={[styles.chipLabel, { color: iconColor }]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

interface TafseerCardProps {
  row: TafseerRow;
  isDownloading: boolean;
  progress:
    | {
        downloaded: number;
        total: number;
        status: string;
      }
    | undefined;
  primaryColor: string;
  dangerColor: string;
  textColor: string;
  onDownload: () => void;
  onCancel: () => void;
  onDelete: () => void;
}

function TafseerCard({
  row,
  isDownloading,
  progress,
  primaryColor,
  dangerColor,
  textColor,
  onDownload,
  onCancel,
  onDelete,
}: TafseerCardProps) {
  const ratio = isDownloading
    ? Math.max(0, Math.min(1, (progress?.downloaded ?? 0) / 1))
    : row.cached
      ? 1
      : 0;
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: 'rgba(255,255,255,0.04)',
          borderColor: textColor + '22',
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <ThemedText type="defaultSemiBold" style={styles.riwayaName}>
          {TAFSEER_ARABIC_LABEL[row.key]}
        </ThemedText>
        {row.cached ? (
          <ThemedText style={[styles.statusBadge, { color: primaryColor }]}>
            ✓ جاهز
          </ThemedText>
        ) : isDownloading ? (
          <ThemedText style={[styles.statusBadge, { color: primaryColor }]}>
            جارٍ التنزيل…
          </ThemedText>
        ) : (
          <ThemedText style={[styles.statusBadge, { color: textColor + '66' }]}>
            غير منزل
          </ThemedText>
        )}
      </View>

      <ThemedText style={styles.cardMeta}>{formatBytes(row.bytes)}</ThemedText>

      <View style={styles.progressBarTrack}>
        <View
          style={[
            styles.progressBarFill,
            {
              width: `${ratio * 100}%`,
              backgroundColor: row.cached ? primaryColor : primaryColor + 'AA',
            },
          ]}
        />
      </View>

      <View style={styles.cardActions}>
        {isDownloading ? (
          <ActionChip
            iconName="cancel"
            iconColor={dangerColor}
            label="إلغاء"
            onPress={onCancel}
          />
        ) : row.cached ? (
          <ActionChip
            iconName="delete"
            iconColor={dangerColor}
            label="حذف"
            onPress={onDelete}
          />
        ) : (
          <ActionChip
            iconName="download"
            iconColor={primaryColor}
            label="تنزيل"
            onPress={onDownload}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    paddingBottom: 80,
  },
  firstLaunchBanner: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  bannerTitle: {
    fontSize: 17,
    marginBottom: 6,
    textAlign: 'center',
  },
  bannerBody: {
    fontSize: 13,
    opacity: 0.75,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 12,
  },
  bannerButton: {
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  summaryCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  summaryBytes: {
    fontSize: 28,
    marginTop: 8,
    fontFamily: 'Tajawal_700Bold',
    lineHeight: 32,
  },
  summaryMeta: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 4,
  },
  summaryBar: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(127,127,127,0.18)',
    marginTop: 6,
    width: '60%',
    overflow: 'hidden',
  },
  summaryBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  sectionTitle: {
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 10,
    paddingVertical: 4,
  },
  sectionHeaderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionCount: {
    fontSize: 13,
    opacity: 0.6,
    fontFamily: 'Tajawal_500Medium',
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  riwayaName: {
    fontSize: 18,
  },
  statusBadge: {
    fontSize: 12,
    fontFamily: 'Tajawal_700Bold',
  },
  cardMeta: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(127,127,127,0.18)',
    marginTop: 10,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(127,127,127,0.25)',
  },
  chipLabel: {
    fontSize: 14,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  footnote: {
    fontSize: 12,
    opacity: 0.5,
    marginTop: 16,
    textAlign: 'center',
  },
});
