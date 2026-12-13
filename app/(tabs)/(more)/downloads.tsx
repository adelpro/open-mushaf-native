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
import {
  ArrowLeftIcon,
  CaretDownIcon,
  CaretUpIcon,
  DownloadSimpleIcon,
  TrashIcon,
  XCircleIcon,
} from 'phosphor-react-native';

import { Seo, ThemedButton, ThemedText, ThemedView } from '@/components';
import { RIWAYA_ARABIC_LABEL, RIWAYAT_LIST } from '@/constants';
import {
  TAFSEER_ARABIC_LABEL,
  TafseerKey,
  TAFSEERS_LIST,
} from '@/constants/TafseerCdn';
import { useNotification } from '@/Context/NotificationProvider';
import {
  useColors,
  useDownloadProgress,
  useMushafDownload,
  useTafseerDownload,
} from '@/hooks';
import {
  downloadedRiwayat,
  downloadedTafseers,
  firstLaunchSeenDownloads,
} from '@/jotai/atoms';
import { Riwaya } from '@/types';
import {
  clearAudioCache,
  deleteMushafRiwaya,
  deleteTafseer,
  formatBytes,
  getAudioCacheSizeBytes,
  getMushafRiwayaDirSizeBytes,
  getMushafRiwayaDownloadedPages,
  getStorageSnapshot,
  getTafseerFileSizeBytes,
  isTafseerCached,
  riwayaEstimatedBytes,
  riwayaTotalPages,
} from '@/utils/downloads';
import { resourceKeyOf } from '@/utils/downloads/types';

const RIWAYAS = [...RIWAYAT_LIST];
const TAFSEER_KEYS = [...TAFSEERS_LIST];

interface RiwayaRow {
  riwaya: Riwaya;
  pagesDownloaded: number;
  pagesTotal: number;
  bytes: number;
  estimatedBytes: number;
}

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

  const [downloaded, setDownloaded] = useAtom(downloadedRiwayat);
  const [downloadedTafseersList, setDownloadedTafseers] =
    useAtom(downloadedTafseers);
  const [firstLaunchSeen, setFirstLaunchSeen] = useAtom(
    firstLaunchSeenDownloads,
  );
  const [dismissedPrompt, setDismissedPrompt] = useState(false);
  const progressMap = useDownloadProgress();

  const { startRiwaya, cancel: cancelRiwaya } = useMushafDownload();
  const { startTafseer, cancel: cancelTafseer } = useTafseerDownload();

  const [rows, setRows] = useState<RiwayaRow[]>([]);
  const [tafseerRows, setTafseerRows] = useState<TafseerRow[]>([]);
  const [totalBytes, setTotalBytes] = useState(0);
  const [audioCacheBytes, setAudioCacheBytes] = useState(0);
  const [quotaBytes, setQuotaBytes] = useState<number | null>(null);
  const [busyRiwaya, setBusyRiwaya] = useState<Riwaya | null>(null);
  const [busyTafseer, setBusyTafseer] = useState<TafseerKey | null>(null);
  const [riwayaSectionExpanded, setRiwayaSectionExpanded] = useState(true);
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
    const nextRiwayas: RiwayaRow[] = await Promise.all(
      RIWAYAS.map(async (riwaya) => ({
        riwaya,
        pagesDownloaded: await getMushafRiwayaDownloadedPages(riwaya),
        pagesTotal: riwayaTotalPages(riwaya),
        bytes: await getMushafRiwayaDirSizeBytes(riwaya),
        estimatedBytes: riwayaEstimatedBytes(riwaya),
      })),
    );
    setRows(nextRiwayas);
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

  const handleDownload = useCallback(
    async (riwaya: Riwaya) => {
      setBusyRiwaya(riwaya);
      try {
        await startRiwaya(riwaya);
        setDownloaded((prev) =>
          prev.includes(riwaya) ? prev : [...prev, riwaya],
        );
        notify(
          `تم تنزيل ${RIWAYA_ARABIC_LABEL[riwaya]} بنجاح`,
          `dl-riwaya-${riwaya}-done`,
          'success',
        );
      } catch (err) {
        notify(
          err instanceof Error
            ? err.message
            : `فشل تنزيل ${RIWAYA_ARABIC_LABEL[riwaya]} — حاول مرة أخرى`,
          `dl-riwaya-${riwaya}-error`,
          'error',
        );
      } finally {
        setBusyRiwaya(null);
        void refreshSizes();
      }
    },
    [startRiwaya, setDownloaded, notify, refreshSizes],
  );

  const handleCancel = useCallback(() => {
    cancelRiwaya();
    setBusyRiwaya(null);
    void refreshSizes();
  }, [cancelRiwaya, refreshSizes]);

  const handleDelete = useCallback(
    async (riwaya: Riwaya) => {
      try {
        await deleteMushafRiwaya(riwaya);
        setDownloaded((prev) => prev.filter((r) => r !== riwaya));
        notify(
          `تم حذف تنزيل ${RIWAYA_ARABIC_LABEL[riwaya]}`,
          `dl-riwaya-${riwaya}-del`,
          'neutral',
        );
      } catch {
        notify('تعذّر الحذف', `dl-riwaya-${riwaya}-del-error`, 'error');
      } finally {
        void refreshSizes();
      }
    },
    [setDownloaded, notify, refreshSizes],
  );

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
        description="تنزيل المصاحف والتفاسير للقراءة دون اتصال بالإنترنت"
      />
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'التنزيلات',
          headerBackVisible: false,
          headerLeft: () => (
            <Pressable
              onPress={() => {
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace('/');
                }
              }}
              hitSlop={8}
              style={styles.headerBackButton}
              accessibilityRole="button"
              accessibilityLabel="رجوع"
            >
              <ArrowLeftIcon size={22} color={textColor} />
            </Pressable>
          ),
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
              يبدأ التطبيق بدون بيانات محمّلة مسبقًا. يمكنك تنزيل الروايات
              والتفاسير الآن أو القراءة مباشرة عبر الإنترنت مع الحفظ التلقائي
              أثناء التصفح.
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
            {downloadedTafseersList.length} تفسير · {downloaded.length} رواية ·{' '}
            ذاكرة الصوت: {formatBytes(audioCacheBytes)}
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
          title="الروايات"
          totalCount={RIWAYAS.length}
          downloadedCount={downloaded.length}
          expanded={riwayaSectionExpanded}
          onToggle={() => setRiwayaSectionExpanded((v) => !v)}
        >
          {sortByStatus(
            rows.map((row) => {
              const riwayaId = resourceKeyOf({
                kind: 'mushaf',
                riwaya: row.riwaya,
              });
              const progress = progressMap[riwayaId];
              const isInProgress =
                busyRiwaya === row.riwaya && progress?.status === 'downloading';
              const isDone = downloaded.includes(row.riwaya);
              const status: RowStatus = isInProgress
                ? 'downloading'
                : isDone
                  ? 'done'
                  : 'pending';
              return { id: row.riwaya, row, status, isDone, isInProgress };
            }),
          ).map(({ id, row, isDone, isInProgress }) => {
            const riwayaId = resourceKeyOf({ kind: 'mushaf', riwaya: id });
            const progress = progressMap[riwayaId];
            return (
              <RiwayaCard
                key={row.riwaya}
                row={row}
                isDone={isDone ?? false}
                isDownloading={isInProgress ?? false}
                progress={progress}
                primaryColor={primaryColor}
                dangerColor={dangerColor}
                textColor={textColor}
                onDownload={() => void handleDownload(row.riwaya)}
                onCancel={handleCancel}
                onDelete={() =>
                  confirmAction(
                    `حذف ${RIWAYA_ARABIC_LABEL[row.riwaya]}`,
                    `سيتم حذف ${row.pagesDownloaded} صفحة من ذاكرة الجهاز. هل تريد المتابعة؟`,
                    () => void handleDelete(row.riwaya),
                  )
                }
              />
            );
          })}

          <ThemedText style={styles.footnote}>
            تنزيل الرواية يجعل صفحاتها متاحة للقراءة دون اتصال بالإنترنت.
          </ThemedText>
        </CollapsibleSection>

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

interface RiwayaCardProps {
  row: RiwayaRow;
  isDone: boolean;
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

function RiwayaCard({
  row,
  isDone,
  isDownloading,
  progress,
  primaryColor,
  dangerColor,
  textColor,
  onDownload,
  onCancel,
  onDelete,
}: RiwayaCardProps) {
  const ratio =
    progress && progress.total > 0
      ? Math.min(1, progress.downloaded / progress.total)
      : isDone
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
          {RIWAYA_ARABIC_LABEL[row.riwaya]}
        </ThemedText>
        {isDone ? (
          <ThemedText style={[styles.statusBadge, { color: primaryColor }]}>
            ✓ جاهز
          </ThemedText>
        ) : isDownloading ? (
          <ThemedText style={[styles.statusBadge, { color: primaryColor }]}>
            جارٍ التنزيل… {progress?.downloaded ?? 0}/
            {progress?.total ?? row.pagesTotal}
          </ThemedText>
        ) : row.pagesDownloaded > 0 ? (
          <ThemedText style={[styles.statusBadge, { color: textColor + '99' }]}>
            {row.pagesDownloaded}/{row.pagesTotal}
          </ThemedText>
        ) : (
          <ThemedText style={[styles.statusBadge, { color: textColor + '66' }]}>
            غير منزل
          </ThemedText>
        )}
      </View>

      <ThemedText
        style={[styles.cardMeta, row.bytes === 0 && { opacity: 0.7 }]}
      >
        {row.pagesTotal} صفحة ·{' '}
        {row.bytes === 0
          ? `≈ ${formatBytes(row.estimatedBytes)}`
          : formatBytes(row.bytes)}
      </ThemedText>

      <View style={styles.progressBarTrack}>
        <View
          style={[
            styles.progressBarFill,
            {
              width: `${ratio * 100}%`,
              backgroundColor: isDone ? primaryColor : primaryColor + 'AA',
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
        ) : isDone ? (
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
            disabled={progress?.status === 'downloading'}
          />
        )}
      </View>
    </View>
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
  headerBackButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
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
  dismissButton: {
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  dismissButtonText: {
    fontSize: 14,
    fontFamily: 'Tajawal_700Bold',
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
