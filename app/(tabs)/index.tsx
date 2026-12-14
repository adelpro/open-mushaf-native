import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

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
import { currentAppVersion, mushafRiwaya, topMenuState } from '@/jotai/atoms';
import { getAppVersion, isWeb } from '@/utils';
import { wasRecentWordLongPress } from '@/utils/readerGestures';

export default function HomeScreen() {
  const setShowTopMenu = useSetAtom(topMenuState);
  const [showChangeLogs, setShowChangeLogs] = useState<boolean>(false);
  const setCurrentVersionValue = useSetAtom(currentAppVersion);
  const currentAppVersionValue = useAtomValue(currentAppVersion);
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);

  useEffect(() => {
    const appVersion = getAppVersion();
    const show =
      !isWeb &&
      currentAppVersionValue !== undefined &&
      currentAppVersionValue !== appVersion;
    setShowChangeLogs(show);
  }, [currentAppVersionValue]);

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
      <Pressable
        style={styles.content}
        onPress={() => {
          if (wasRecentWordLongPress()) return;
          setShowTopMenu((prev) => !prev);
        }}
      >
        {mushafRiwayaValue === undefined ? <SelectRiwaya /> : <MushafPage />}
      </Pressable>
      {mushafRiwayaValue !== undefined && <TopMenu />}
      {mushafRiwayaValue !== undefined && <AudioMiniPlayer />}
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
