/**
 * Icon-only action cluster for TopMenu: renders up to 3 user-pinned actions
 * plus the permanently pinned More (···) button.
 */
import React from 'react';
import { Pressable, View } from 'react-native';

import { useAtom, useAtomValue, useSetAtom } from 'jotai/react';

import type { AhkamUnavailableReason } from '@/components/AhkamUnavailableModal';
import { DotsThreeIcon } from '@/components/icons';
import {
  ahkamPanelVisible,
  audioPlayerVisible,
  mushafAhkamEnabled,
  mushafRiwaya,
  pinnedTopMenuActions,
  readerDisplayMode,
  topMenuState,
} from '@/jotai/atoms';
import { getAhkamAvailability } from '@/utils/ahkamCapability';
import {
  getNextDisplayModeActionLabel,
  sanitizeReaderDisplayMode,
} from '@/utils/displayMode';
import { resolveMushafLayout } from '@/utils/mushafLayout';

import { executeTopMenuAction, renderTopMenuActionIcon } from './actionHelpers';
import {
  sanitizePinnedActions,
  TOP_MENU_ACTIONS,
  type TopMenuActionId,
} from './actionsRegistry';
import { styles } from './styles';
import { TopMenuTheme } from './theme';
import { useDailyProgress } from './useDailyProgress';

const ICON_SIZE = 20;

const ACTION_BY_ID = Object.fromEntries(
  TOP_MENU_ACTIONS.map((a) => [a.id, a]),
) as Record<TopMenuActionId, (typeof TOP_MENU_ACTIONS)[number]>;

interface TopMenuActionsProps {
  theme: TopMenuTheme;
  onOpenMore: () => void;
  onShowAhkamUnavailable: (reason: AhkamUnavailableReason) => void;
}

export function TopMenuActions({
  theme,
  onOpenMore,
  onShowAhkamUnavailable,
}: TopMenuActionsProps) {
  const dismiss = useSetAtom(topMenuState);
  const rawPinned = useAtomValue(pinnedTopMenuActions);
  const pinnedIds = sanitizePinnedActions(rawPinned);
  const [audioVisible, setAudioVisible] = useAtom(audioPlayerVisible);
  const [ahkamVisible, setAhkamVisible] = useAtom(ahkamPanelVisible);
  const [rawDisplayMode, setDisplayMode] = useAtom(readerDisplayMode);
  const displayMode = sanitizeReaderDisplayMode(rawDisplayMode);
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const ahkamEnabled = useAtomValue(mushafAhkamEnabled);
  const ahkamAvailability = getAhkamAvailability(
    resolveMushafLayout(mushafRiwayaValue),
    ahkamEnabled,
  );
  const progressValue = useDailyProgress();

  return (
    <View style={styles.actionsSection}>
      {pinnedIds.map((id) => {
        const meta = ACTION_BY_ID[id];
        const isAhkamUnavailable =
          id === 'ahkam' && ahkamAvailability !== 'available';
        const isActive =
          (id === 'audio' && audioVisible) ||
          (id === 'ahkam' && ahkamVisible && !isAhkamUnavailable) ||
          (id === 'fullscreen' && displayMode !== 'normal');
        const accessibilityLabel =
          id === 'fullscreen'
            ? getNextDisplayModeActionLabel(displayMode)
            : meta.label;

        return (
          <Pressable
            key={id}
            onPress={() =>
              executeTopMenuAction(id, {
                dismissTopMenu: dismiss,
                displayMode,
                setDisplayMode,
                setAudioVisible,
                setAhkamVisible,
                ahkamAvailability,
                onShowAhkamUnavailable,
              })
            }
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityHint={
              isAhkamUnavailable
                ? 'اضغط لمعرفة سبب عدم توفر دليل الأحكام'
                : meta.accessibilityHint
            }
            accessibilityState={
              isAhkamUnavailable
                ? { disabled: true }
                : id === 'audio' || id === 'ahkam' || id === 'fullscreen'
                  ? { expanded: isActive }
                  : undefined
            }
            style={({ pressed }) => [
              styles.iconButton,
              {
                backgroundColor: isActive
                  ? theme.actionButtonBackground
                  : 'transparent',
                opacity: isAhkamUnavailable
                  ? pressed
                    ? 0.3
                    : 0.42
                  : pressed
                    ? 0.65
                    : 1,
              },
            ]}
          >
            {renderTopMenuActionIcon(id, {
              size: ICON_SIZE,
              color: theme.iconColor,
              displayMode,
              audioVisible,
              ahkamVisible,
              ahkamAvailability,
              progressValue,
              progressTrack: theme.progressTrack,
            })}
          </Pressable>
        );
      })}

      <Pressable
        onPress={() => {
          dismiss(false);
          onOpenMore();
        }}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel="المزيد"
        accessibilityHint="اضغط لعرض جميع إجراءات القراءة وتثبيت الأيقونات"
        style={({ pressed }) => [
          styles.iconButton,
          { opacity: pressed ? 0.65 : 1 },
        ]}
      >
        <DotsThreeIcon size={22} weight="bold" color={theme.iconColor} />
      </Pressable>
    </View>
  );
}
