import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useRouter } from 'expo-router';
import { useAtomValue, useSetAtom } from 'jotai/react';

import {
  AudioMiniPlayer,
  ChangeLogs,
  MushafPage,
  ReadingPositionBanner,
  SelectRiwaya,
  Seo,
  ThemedView,
  TopMenu,
} from '@/components';
import {
  currentAppVersion,
  downloadedRiwayat,
  downloadedTafseers,
  finishedTutorial,
  firstLaunchSeenDownloads,
  mushafRiwaya,
  topMenuState,
} from '@/jotai/atoms';
import { getAppVersion, isWeb } from '@/utils';

export default function HomeScreen() {
  const router = useRouter();
  const setShowTopMenu = useSetAtom(topMenuState);
  const [showChangeLogs, setShowChangeLogs] = useState<boolean>(false);
  const setCurrentVersionValue = useSetAtom(currentAppVersion);
  const currentAppVersionValue = useAtomValue(currentAppVersion);
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const finishedTutorialValue = useAtomValue(finishedTutorial);
  const firstLaunchSeen = useAtomValue(firstLaunchSeenDownloads);
  const setFirstLaunchSeen = useSetAtom(firstLaunchSeenDownloads);
  const downloadedRiwayatValue = useAtomValue(downloadedRiwayat);
  const downloadedTafseersValue = useAtomValue(downloadedTafseers);
  const hasPromptedDownloadsRef = useRef(false);

  useEffect(() => {
    const appVersion = getAppVersion();
    const show =
      !isWeb &&
      currentAppVersionValue !== undefined &&
      currentAppVersionValue !== appVersion;
    setShowChangeLogs(show);
  }, [currentAppVersionValue]);

  // First-start offline prompt: if tutorial is completed and 0 offline packs
  // are downloaded, suggest the dismissible Downloads screen once.
  useEffect(() => {
    if (
      !finishedTutorialValue ||
      firstLaunchSeen ||
      showChangeLogs ||
      hasPromptedDownloadsRef.current
    ) {
      return;
    }
    if (
      downloadedRiwayatValue.length > 0 ||
      downloadedTafseersValue.length > 0
    ) {
      return;
    }

    const id = setTimeout(() => {
      hasPromptedDownloadsRef.current = true;
      setFirstLaunchSeen(true);
      router.push('/downloads?firstLaunch=1');
    }, 250);
    return () => clearTimeout(id);
  }, [
    downloadedRiwayatValue.length,
    downloadedTafseersValue.length,
    finishedTutorialValue,
    firstLaunchSeen,
    router,
    setFirstLaunchSeen,
    showChangeLogs,
  ]);

  const handleCloseChangeLogs = useCallback(() => {
    setShowChangeLogs(false);
    setCurrentVersionValue(getAppVersion());
  }, [setCurrentVersionValue]);

  return (
    <ThemedView style={styles.container}>
      <Seo
        title="المصحف المفتوح - المصحف"
        description="قرآءة القرآن مع خيارات متعددة للقراءات والتفاسير"
      />
      <ReadingPositionBanner />
      <ChangeLogs visible={showChangeLogs} onClose={handleCloseChangeLogs} />
      <Pressable style={styles.content} onPress={() => setShowTopMenu(true)}>
        {mushafRiwayaValue === undefined ? (
          <SelectRiwaya />
        ) : (
          <>
            <TopMenu />
            <MushafPage />
            <AudioMiniPlayer />
          </>
        )}
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    height: '100%',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
