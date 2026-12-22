/**
 * Mushaf reader TopMenu overlay — single-row hairline bar with Surah/Juz/Page
 * navigation and icon-only actions (Audio, Search, More).
 *
 * Shown when `topMenuState` is true (soft tap on the Mushaf page).
 */
import React, { useState } from 'react';

import { useAtomValue } from 'jotai/react';
import Animated, { SlideInUp, SlideOutUp } from 'react-native-reanimated';

import {
  AhkamUnavailableModal,
  type AhkamUnavailableReason,
} from '@/components/AhkamUnavailableModal';
import { topMenuState } from '@/jotai/atoms';

import { TopMenuMoreSheet } from './MoreSheet';
import { styles } from './styles';
import { useTopMenuTheme } from './theme';
import { TopMenuBar } from './TopMenuBar';
import { useMushafContext } from './useMushafContext';

export function TopMenu() {
  const visible = useAtomValue(topMenuState);
  const [moreOpen, setMoreOpen] = useState(false);
  const [ahkamUnavailableReason, setAhkamUnavailableReason] =
    useState<AhkamUnavailableReason | null>(null);
  const theme = useTopMenuTheme();
  const context = useMushafContext();

  return (
    <>
      {visible && (
        <Animated.View
          entering={SlideInUp.duration(260)}
          exiting={SlideOutUp.duration(200)}
          style={styles.container}
          pointerEvents="box-none"
        >
          <TopMenuBar
            context={context}
            theme={theme}
            onOpenMore={() => setMoreOpen(true)}
            onShowAhkamUnavailable={setAhkamUnavailableReason}
          />
        </Animated.View>
      )}

      <TopMenuMoreSheet
        open={moreOpen}
        theme={theme}
        onDismiss={() => setMoreOpen(false)}
        onShowAhkamUnavailable={setAhkamUnavailableReason}
      />

      <AhkamUnavailableModal
        reason={ahkamUnavailableReason}
        onDismiss={() => setAhkamUnavailableReason(null)}
      />
    </>
  );
}
