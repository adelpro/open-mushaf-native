import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAtom, useAtomValue } from 'jotai/react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors, useResponsiveLayout } from '@/hooks';
import {
  ahkamPanelVisible,
  audioPlayerVisible,
  bookViewMode,
  bottomMenuState,
  mushafAhkamEnabled,
  mushafRiwaya,
  readingMode,
} from '@/jotai/atoms';
import { getAhkamAvailability } from '@/utils/ahkamCapability';
import { resolveEffectiveBookView } from '@/utils/bookView';
import { layoutDirectionStyle } from '@/utils/layoutDirection';
import { resolveMushafLayout } from '@/utils/mushafLayout';
import { COMPACT_CONTENT_MAX_WIDTH } from '@/utils/responsiveLayout';

import { AhkamPanel } from './AhkamPanel';
import { AudioMiniPlayer } from './AudioMiniPlayer';

/**
 * Coordinates the docked `AhkamPanel` and `AudioMiniPlayer` below the Mushaf
 * in one persistent React tree so mode/orientation/fold changes never unmount
 * `AudioMiniPlayer` or interrupt playback.
 *
 * - Single / vertical reading: stacks `AhkamPanel` above `AudioMiniPlayer`.
 * - Wide `double` / `tafseer` with both open: 50/50 LTR row (`AhkamPanel`
 *   under the left Mushaf pane, `AudioMiniPlayer` under the right pane).
 * - Wide `double` / `tafseer` with one open: centers the active bar inside
 *   the full-width dock with `maxWidth: COMPACT_CONTENT_MAX_WIDTH` (640dp).
 */
export function BottomDock() {
  const [ahkamVisible, setAhkamVisible] = useAtom(ahkamPanelVisible);
  const audioVisible = useAtomValue(audioPlayerVisible);
  const isBottomBarVisible = useAtomValue(bottomMenuState);
  const readingModeValue = useAtomValue(readingMode);
  const bookViewModeValue = useAtomValue(bookViewMode);
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const ahkamEnabled = useAtomValue(mushafAhkamEnabled);
  const { isSpread } = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const { cardColor } = useColors();

  const layout = resolveMushafLayout(mushafRiwayaValue);
  const availability = getAhkamAvailability(layout, ahkamEnabled);

  useEffect(() => {
    if (availability !== 'available' && ahkamVisible) {
      setAhkamVisible(false);
    }
  }, [ahkamVisible, availability, setAhkamVisible]);

  const effectiveAhkamVisible = ahkamVisible && availability === 'available';
  const bothVisible = effectiveAhkamVisible && audioVisible;
  const anyVisible = effectiveAhkamVisible || audioVisible;

  const isWideRow =
    readingModeValue !== 'vertical' &&
    resolveEffectiveBookView(bookViewModeValue, isSpread) !== 'single';

  const useSideBySide = isWideRow && bothVisible;
  const centerSingleWide = isWideRow && anyVisible && !bothVisible;

  return (
    <View
      style={[
        styles.dock,
        useSideBySide && styles.dockRow,
        centerSingleWide && styles.dockCentered,
        anyVisible && {
          backgroundColor: cardColor,
          paddingBottom: isBottomBarVisible ? 0 : insets.bottom,
        },
      ]}
    >
      <View
        style={[
          styles.slot,
          useSideBySide && styles.slotHalf,
          centerSingleWide &&
            effectiveAhkamVisible &&
            styles.slotCenteredSingle,
          !effectiveAhkamVisible && styles.slotHidden,
        ]}
      >
        <AhkamPanel />
      </View>

      <View
        style={[
          styles.slot,
          useSideBySide && styles.slotHalf,
          centerSingleWide && audioVisible && styles.slotCenteredSingle,
          !audioVisible && styles.slotHidden,
        ]}
      >
        <AudioMiniPlayer />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    width: '100%',
    flexDirection: 'column',
  },
  dockRow: {
    flexDirection: 'row',
    ...layoutDirectionStyle('ltr'),
    alignItems: 'stretch',
  },
  dockCentered: {
    alignItems: 'center',
  },
  slot: {
    width: '100%',
  },
  slotHalf: {
    flex: 1,
    minWidth: 0,
    width: 'auto',
    justifyContent: 'flex-end',
  },
  slotCenteredSingle: {
    width: '100%',
    maxWidth: COMPACT_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  slotHidden: {
    display: 'none',
  },
});
