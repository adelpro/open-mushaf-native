import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import {
  activateKeepAwakeAsync,
  deactivateKeepAwake,
  isAvailableAsync,
} from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAtom, useAtomValue, useSetAtom } from 'jotai/react';
import { getFirstVerseOfPage } from 'open-quran-view/view/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { XIcon } from '@/components/icons';
import { type PaletteMode, resolveMushafSurface } from '@/constants';
import {
  useAppColorScheme,
  useAppPalette,
  useColors,
  useCurrentPage,
  useQuranMetadata,
} from '@/hooks';
import {
  ahkamPanelVisible,
  audioActiveAyah,
  audioAutoPageTurn,
  audioPlayerVisible,
  autoRestartKhatm,
  bookViewMode,
  dailyTrackerCompleted,
  dailyTrackerGoal,
  hizbNotification,
  hizbNotificationLastMultiple,
  mushafContrast,
  mushafRiwaya,
  passengerMotionCuesEnabled,
  readingMode,
  showTrackerNotification,
} from '@/jotai/atoms';
import {
  findPageForVerse,
  markAutoTurnedPage,
  PageVerseAnchor,
} from '@/utils/audioPageSync';
import { BOOK_VIEW_MODES, type BookViewMode } from '@/utils/bookView';
import {
  accumulateDailyProgress,
  checkRepeatingHizbNotification,
  computeReadingStepDelta,
} from '@/utils/hizbProgress';
import { resolveMushafLayout } from '@/utils/mushafLayout';
import { getSEOMetadataByPage } from '@/utils/quranMetadataUtils';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';

import { HorizontalMushafPage } from './HorizontalMushafPage';
import { PassengerMotionCuesOverlay } from './PassengerMotionCuesOverlay';
import { Seo } from './Seo';
import { ThemedButton } from './ThemedButton';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';
import { VerticalMushafList } from './VerticalMushafList';
import { useNotification } from '../Context/NotificationProvider';

/**
 * The core viewing component representing an individual page of the Mushaf.
 * Handles the orchestration of displaying the Quran image (Hafs/Warsh), rendering interactive UI overlays,
 * preloading adjacent page assets, tracking read progress, and capturing touch gestures for navigation.
 *
 * @returns A fully interactive Mushaf page view complete with SEO metadata, localized notifications, and touch-drag support.
 */
export function MushafPage() {
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const mushafContrastValue = useAtomValue(mushafContrast);
  const readingModeValue = useAtomValue(readingMode);
  const passengerMotionCuesEnabledValue = useAtomValue(
    passengerMotionCuesEnabled,
  );
  const autoRestartKhatmValue = useAtomValue(autoRestartKhatm);
  const [khatmModalVisible, setKhatmModalVisible] = useState(false);

  const hizbNotificationValue = useAtomValue(hizbNotification);
  const [lastHizbNotified, setLastHizbNotified] = useAtom(
    hizbNotificationLastMultiple,
  );

  const setDailyTrackerCompletedValue = useSetAtom(dailyTrackerCompleted);
  const setBookViewModeValue = useSetAtom(bookViewMode);
  const setAhkamPanelVisibleValue = useSetAtom(ahkamPanelVisible);
  const setAudioPlayerVisibleValue = useSetAtom(audioPlayerVisible);

  const showTrackerNotificationValue = useAtomValue(showTrackerNotification);
  const [showGoalNotification, setShowGoalNotification] = useState(false);

  const [progressValue, setProgressValue] = useState(0);
  const dailyTrackerGoalValue = useAtomValue(dailyTrackerGoal);
  const dailyTrackerCompletedValue = useAtomValue(dailyTrackerCompleted);
  const previousTrackedPageRef = useRef<number | null>(null);

  const {
    thumnData,
    surahData,
    specsData,
    isLoading: metadataIsLoading,
    error: metadataError,
  } = useQuranMetadata();
  const activeAudioAyah = useAtomValue(audioActiveAyah);
  const isAudioVisible = useAtomValue(audioPlayerVisible);
  const autoPageTurnEnabled = useAtomValue(audioAutoPageTurn);
  const lastAutoTurnKeyRef = useRef<string | null>(null);
  const prevPageForAutoTurnRef = useRef<number | null>(null);

  const { defaultNumberOfPages } = specsData;
  const { notify } = useNotification();

  const colorScheme = useAppColorScheme();
  const palette = useAppPalette();
  const paletteMode: PaletteMode = colorScheme === 'dark' ? 'dark' : 'light';
  const { tintColor, ivoryColor, cardColor, iconColor } = useColors();
  const router = useRouter();

  const { currentPage, setCurrentPage, isTemporaryNavigation } =
    useCurrentPage();
  const {
    temporary = 'false',
    bookView,
    ahkamPanel,
    audioPlayer,
  } = useLocalSearchParams<{
    temporary?: string;
    bookView?: string;
    ahkamPanel?: string;
    audioPlayer?: string;
  }>();

  useEffect(() => {
    if (bookView && BOOK_VIEW_MODES.includes(bookView as BookViewMode)) {
      setBookViewModeValue(bookView as BookViewMode);
    }
    if (ahkamPanel === 'true' || ahkamPanel === 'false') {
      setAhkamPanelVisibleValue(ahkamPanel === 'true');
    }
    if (audioPlayer === 'true' || audioPlayer === 'false') {
      setAudioPlayerVisibleValue(audioPlayer === 'true');
    }
  }, [
    ahkamPanel,
    audioPlayer,
    bookView,
    setAhkamPanelVisibleValue,
    setAudioPlayerVisibleValue,
    setBookViewModeValue,
  ]);

  const insets = useSafeAreaInsets();

  const seoMetadata = getSEOMetadataByPage(surahData, thumnData, currentPage);

  // Add this effect to handle tracker notification visibility
  useEffect(() => {
    progressValue === 1 && setShowGoalNotification(true);
  }, [progressValue]);

  // Disable showGoalNotification after 3sec
  useEffect(() => {
    if (!showGoalNotification) {
      return;
    }

    const timer = setTimeout(() => {
      setShowGoalNotification(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [showGoalNotification]);

  // Progress calculation effect
  useEffect(() => {
    const newProgress =
      dailyTrackerGoalValue > 0
        ? dailyTrackerCompletedValue.value / dailyTrackerGoalValue
        : 0;
    setProgressValue(newProgress);
  }, [dailyTrackerGoalValue, dailyTrackerCompletedValue.value]);

  const handleSetPage = useCallback(
    (page: number) => {
      // Bounds check
      if (page < 1 || page > defaultNumberOfPages) return;
      if (page === currentPage) return;

      setCurrentPage(page);
      router.setParams({
        page: page.toString(),
        ...(temporary ? { temporary: temporary.toString() } : {}),
      });
    },
    [currentPage, defaultNumberOfPages, router, temporary, setCurrentPage],
  );

  const handleRestartFromFatiha = useCallback(() => {
    setKhatmModalVisible(false);
    handleSetPage(1);
    triggerSelectionHaptic();
  }, [handleSetPage]);

  const handleEndOfMushafForward = useCallback(() => {
    if (autoRestartKhatmValue) {
      handleRestartFromFatiha();
      return;
    }
    setKhatmModalVisible(true);
  }, [autoRestartKhatmValue, handleRestartFromFatiha]);

  // Auto page turn while recitation advances across layout pages.
  useEffect(() => {
    if (!autoPageTurnEnabled || !isAudioVisible || !activeAudioAyah) {
      lastAutoTurnKeyRef.current = null;
      prevPageForAutoTurnRef.current = currentPage;
      return;
    }
    const key = `${activeAudioAyah.surah}:${activeAudioAyah.aya}`;
    const pageChangedWithoutAyahChange =
      prevPageForAutoTurnRef.current !== null &&
      prevPageForAutoTurnRef.current !== currentPage &&
      key === lastAutoTurnKeyRef.current;
    prevPageForAutoTurnRef.current = currentPage;
    if (pageChangedWithoutAyahChange) return;
    if (key === lastAutoTurnKeyRef.current) return;
    lastAutoTurnKeyRef.current = key;

    if (!defaultNumberOfPages || defaultNumberOfPages < 1) return;

    const layout = resolveMushafLayout(mushafRiwayaValue);
    let cancelled = false;

    const getPageStart = async (
      page: number,
    ): Promise<PageVerseAnchor | null> => {
      const loc = await getFirstVerseOfPage(page, layout);
      if (!loc) return null;
      return {
        surah: loc.surah,
        verse: loc.verse,
        wordPosition: loc.wordPosition > 0 ? loc.wordPosition : 1,
      };
    };

    void findPageForVerse(
      { surah: activeAudioAyah.surah, verse: activeAudioAyah.aya },
      currentPage,
      defaultNumberOfPages,
      getPageStart,
    ).then((targetPage) => {
      if (cancelled) return;
      if (targetPage && targetPage !== currentPage) {
        markAutoTurnedPage(targetPage);
        handleSetPage(targetPage);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    activeAudioAyah,
    autoPageTurnEnabled,
    currentPage,
    defaultNumberOfPages,
    handleSetPage,
    isAudioVisible,
    mushafRiwayaValue,
  ]);

  useEffect(() => {
    const tag = 'MushafPage';
    const enableKeepAwake = async () => {
      const isAvailable = await isAvailableAsync();
      if (Platform.OS === 'web' || !isAvailable) return;
      await activateKeepAwakeAsync(tag);
    };

    enableKeepAwake();

    return () => {
      const disableKeepAwake = async () => {
        const isAvailable = await isAvailableAsync();
        if (Platform.OS !== 'web' && isAvailable) {
          deactivateKeepAwake(tag);
        }
      };
      disableKeepAwake();
    };
  }, []);

  useEffect(() => {
    if (dailyTrackerCompletedValue.value <= 0) return;
    const today = new Date().toDateString();
    const lastMultiple =
      lastHizbNotified.date === today ? lastHizbNotified.multiple : 0;
    const result = checkRepeatingHizbNotification(
      dailyTrackerCompletedValue.value,
      hizbNotificationValue,
      lastMultiple,
    );
    if (!result.shouldNotify || !result.message) return;

    setLastHizbNotified({
      multiple: result.nextMultiple,
      date: today,
    });
    notify(result.message, 'hizb_notification', 'neutral');
  }, [
    dailyTrackerCompletedValue.value,
    hizbNotificationValue,
    lastHizbNotified.date,
    lastHizbNotified.multiple,
    notify,
    setLastHizbNotified,
  ]);

  useEffect(() => {
    // Show tracker goal notification if needed
    if (showTrackerNotificationValue && showGoalNotification) {
      notify(
        'تم إكمال الورد اليومي بنجاح',
        'tracker_goal_notification',
        'neutral',
      );
    }
  }, [notify, showGoalNotification, showTrackerNotificationValue]);

  useEffect(() => {
    // Skip page jumps (search, jump-to-page, jump-to-surah) and accumulate
    // incremental forward reading steps so earned daily progress is never lost.
    if (isTemporaryNavigation) {
      previousTrackedPageRef.current = null;
      return;
    }
    if (typeof currentPage !== 'number' || thumnData.length === 0) return;

    const prevPage = previousTrackedPageRef.current;
    previousTrackedPageRef.current = currentPage;
    if (prevPage === null || prevPage === currentPage) return;

    const delta = computeReadingStepDelta(
      prevPage,
      currentPage,
      thumnData,
      false,
      2,
    );
    if (delta.pagesDelta <= 0 && delta.hizbsDelta <= 0) return;

    const today = new Date().toDateString();
    setDailyTrackerCompletedValue((prev) =>
      accumulateDailyProgress(prev, delta, today),
    );
  }, [
    isTemporaryNavigation,
    currentPage,
    thumnData,
    setDailyTrackerCompletedValue,
  ]);

  const containerBackgroundColor = resolveMushafSurface(
    palette,
    paletteMode,
    mushafContrastValue,
  );

  // Handle errors from metadata loading
  if (metadataError) {
    return (
      <ThemedView
        style={[styles.errorContainer, { backgroundColor: ivoryColor }]}
      >
        <ThemedText type="defaultSemiBold">{metadataError}</ThemedText>
      </ThemedView>
    );
  }

  // Show loading state if metadata is loading
  if (metadataIsLoading) {
    return (
      <ThemedView
        style={[styles.loadingContainer, { backgroundColor: ivoryColor }]}
      >
        <ActivityIndicator size="large" color={tintColor} />
      </ThemedView>
    );
  }

  const topOffset = isTemporaryNavigation ? 0 : insets.top;

  if (readingModeValue === 'vertical') {
    return (
      <>
        <Seo
          title={seoMetadata.title}
          description={seoMetadata.description}
          keywords={seoMetadata.keywords}
        />
        <VerticalMushafList
          currentPage={currentPage}
          totalPages={defaultNumberOfPages}
          isTemporaryNavigation={isTemporaryNavigation}
          backgroundColor={containerBackgroundColor}
          onVisiblePageChange={handleSetPage}
        />
        {passengerMotionCuesEnabledValue && <PassengerMotionCuesOverlay />}
      </>
    );
  }

  return (
    <>
      <Seo
        title={seoMetadata.title}
        description={seoMetadata.description}
        keywords={seoMetadata.keywords}
      />
      <HorizontalMushafPage
        handleSetPage={handleSetPage}
        topOffset={topOffset}
        onEndOfMushafForward={handleEndOfMushafForward}
      />
      {passengerMotionCuesEnabledValue && <PassengerMotionCuesOverlay />}
      <Modal
        animationType="fade"
        transparent
        visible={khatmModalVisible}
        onRequestClose={() => setKhatmModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setKhatmModalVisible(false)}
          accessibilityLabel="إغلاق نافذة إتمام المصحف"
          accessibilityRole="button"
        >
          <ThemedView
            style={[styles.modalContent, { backgroundColor: cardColor }]}
            onStartShouldSetResponder={() => true}
          >
            <ThemedView
              style={[styles.modalHeader, { borderBottomColor: ivoryColor }]}
            >
              <ThemedText style={styles.modalTitle}>ختم المصحف</ThemedText>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setKhatmModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="إغلاق نافذة إتمام المصحف"
              >
                <XIcon size={24} color={iconColor} />
              </TouchableOpacity>
            </ThemedView>

            <ThemedText style={styles.modalMessage}>
              لقد أتممت قراءة المصحف — هل تريد البدء من جديد من سورة الفاتحة؟
            </ThemedText>

            <ThemedView style={styles.modalActions}>
              <ThemedButton
                inline
                variant="outlined-primary"
                onPress={() => setKhatmModalVisible(false)}
                style={styles.modalButton}
              >
                ابقَ هنا
              </ThemedButton>
              <ThemedButton
                inline
                variant="primary"
                onPress={handleRestartFromFatiha}
                style={styles.modalButton}
              >
                ابدأ من الفاتحة
              </ThemedButton>
            </ThemedView>
          </ThemedView>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    width: '100%',
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingContainer: {
    width: '100%',
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    paddingVertical: 20,
  },
  modalContent: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 12,
    padding: 16,
    elevation: 5,
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    minHeight: 40,
    backgroundColor: 'transparent',
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Tajawal_700Bold',
    textAlignVertical: 'center',
  },
  closeButton: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    fontFamily: 'Tajawal_400Regular',
    lineHeight: 26,
  },
  modalActions: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
    width: '100%',
    backgroundColor: 'transparent',
  },
  modalButton: {
    flex: 1,
    minHeight: 46,
  },
});
