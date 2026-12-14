/**
 * Icon-only action cluster for TopMenu: renders up to 3 user-pinned actions
 * plus the permanently pinned More (···) button.
 */
import React from 'react';
import { Pressable, View } from 'react-native';

import { useAtom, useAtomValue, useSetAtom } from 'jotai/react';
import { DotsThreeIcon } from 'phosphor-react-native';

import {
  audioPlayerVisible,
  bottomMenuState,
  pinnedTopMenuActions,
  topMenuState,
} from '@/jotai/atoms';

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
}

export function TopMenuActions({ theme, onOpenMore }: TopMenuActionsProps) {
  const dismiss = useSetAtom(topMenuState);
  const rawPinned = useAtomValue(pinnedTopMenuActions);
  const pinnedIds = sanitizePinnedActions(rawPinned);
  const [audioVisible, setAudioVisible] = useAtom(audioPlayerVisible);
  const [showBottomMenu, setBottomMenu] = useAtom(bottomMenuState);
  const progressValue = useDailyProgress();

  return (
    <View style={styles.actionsSection}>
      {pinnedIds.map((id) => {
        const meta = ACTION_BY_ID[id];
        const isActive =
          (id === 'audio' && audioVisible) ||
          (id === 'fullscreen' && !showBottomMenu);

        return (
          <Pressable
            key={id}
            onPress={() =>
              executeTopMenuAction(id, {
                dismissTopMenu: dismiss,
                setBottomMenu,
                setAudioVisible,
              })
            }
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={meta.label}
            accessibilityHint={meta.accessibilityHint}
            accessibilityState={
              id === 'audio' || id === 'fullscreen'
                ? { expanded: isActive }
                : undefined
            }
            style={({ pressed }) => [
              styles.iconButton,
              {
                backgroundColor: isActive
                  ? theme.actionButtonBackground
                  : 'transparent',
                opacity: pressed ? 0.65 : 1,
              },
            ]}
          >
            {renderTopMenuActionIcon(id, {
              size: ICON_SIZE,
              color: theme.iconColor,
              showBottomMenu,
              audioVisible,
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
