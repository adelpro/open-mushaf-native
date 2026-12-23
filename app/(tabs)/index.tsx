import { useCallback, useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { useIsFocused } from 'expo-router/react-navigation';
import { useAtom, useAtomValue, useSetAtom } from 'jotai/react';
import { SystemBars } from 'react-native-edge-to-edge';

import {
  BottomDock,
  ChangeLogs,
  MushafPage,
  ReadingPositionBanner,
  SelectRiwaya,
  Seo,
  ThemedView,
  TopMenu,
} from '@/components';
import { useAppColorScheme } from '@/hooks';
import {
  currentAppVersion,
  mushafRiwaya,
  readerDisplayMode,
  topMenuState,
} from '@/jotai/atoms';
import { getAppVersion, isWeb } from '@/utils';
import {
  exitWebFullscreen,
  isWebFullscreenActive,
  sanitizeReaderDisplayMode,
} from '@/utils/displayMode';

export default function HomeScreen() {
  const [showChangeLogs, setShowChangeLogs] = useState<boolean>(false);
  const setCurrentVersionValue = useSetAtom(currentAppVersion);
  const currentAppVersionValue = useAtomValue(currentAppVersion);
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const [rawDisplayMode, setDisplayMode] = useAtom(readerDisplayMode);
  const displayMode = sanitizeReaderDisplayMode(rawDisplayMode);
  const isTopMenuVisible = useAtomValue(topMenuState);
  const isFocused = useIsFocused();
  const colorScheme = useAppColorScheme();

  const isImmersiveActive =
    isFocused && mushafRiwayaValue !== undefined && displayMode === 'immersive';
  const hideNativeSystemBars = isImmersiveActive && !isTopMenuVisible;

  useEffect(() => {
    const appVersion = getAppVersion();
    const show =
      !isWeb &&
      currentAppVersionValue !== undefined &&
      currentAppVersionValue !== appVersion;
    setShowChangeLogs(show);
  }, [currentAppVersionValue]);

  // Keep Web Fullscreen API synchronized with immersive display mode:
  // exiting browser fullscreen (e.g. pressing Esc) steps back to fullscreen mode,
  // and leaving immersive mode or leaving the reader exits browser fullscreen.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;

    if (!isImmersiveActive) {
      if (isWebFullscreenActive()) {
        void exitWebFullscreen();
      }
      return;
    }

    const handleFullscreenChange = () => {
      if (!isWebFullscreenActive()) {
        setDisplayMode((prev) => (prev === 'immersive' ? 'fullscreen' : prev));
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener(
        'webkitfullscreenchange',
        handleFullscreenChange,
      );
    };
  }, [isImmersiveActive, setDisplayMode]);

  const handleCloseChangeLogs = useCallback(() => {
    setShowChangeLogs(false);
    setCurrentVersionValue(getAppVersion());
  }, [setCurrentVersionValue]);

  return (
    <ThemedView style={styles.container}>
      {Platform.OS !== 'web' && isImmersiveActive ? (
        <SystemBars
          style={colorScheme === 'dark' ? 'light' : 'dark'}
          hidden={hideNativeSystemBars}
        />
      ) : null}
      <Seo
        title="المصحف المفتوح - المصحف"
        description="قرآءة القرآن مع خيارات متعددة للقراءات والتفاسير"
      />
      <ReadingPositionBanner />
      <ChangeLogs visible={showChangeLogs} onClose={handleCloseChangeLogs} />
      <View style={styles.content}>
        {mushafRiwayaValue === undefined ? <SelectRiwaya /> : <MushafPage />}
      </View>
      {mushafRiwayaValue !== undefined && <TopMenu />}
      {mushafRiwayaValue !== undefined && <BottomDock />}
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
