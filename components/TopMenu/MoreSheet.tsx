/**
 * Bottom sheet opened from TopMenu's More (···) action listing all 6 reader
 * actions (directly actionable) plus a pin/unpin toggle for TopMenuBar.
 */
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { useAtom, useAtomValue, useSetAtom } from 'jotai/react';

import type { AhkamUnavailableReason } from '@/components/AhkamUnavailableModal';
import { PushPinIcon } from '@/components/icons';
import { ThemedText } from '@/components/ThemedText';
import { NativeBottomSheet } from '@/components/ui';
import { useResponsiveLayout } from '@/hooks';
import {
  ahkamPanelVisible,
  audioPlayerVisible,
  bookViewMode,
  bottomMenuState,
  mushafAhkamEnabled,
  mushafRiwaya,
  pinnedTopMenuActions,
  topMenuState,
} from '@/jotai/atoms';
import { getAhkamAvailability } from '@/utils/ahkamCapability';
import { BOOK_VIEW_LABELS, BOOK_VIEW_MODES } from '@/utils/bookView';
import { resolveMushafLayout } from '@/utils/mushafLayout';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';

import { executeTopMenuAction, renderTopMenuActionIcon } from './actionHelpers';
import {
  MAX_PINNED_TOP_MENU_ACTIONS,
  sanitizePinnedActions,
  togglePinnedAction,
  TOP_MENU_ACTIONS,
  type TopMenuActionId,
} from './actionsRegistry';
import { styles } from './styles';
import { TopMenuTheme } from './theme';
import { useDailyProgress } from './useDailyProgress';

interface TopMenuMoreSheetProps {
  open: boolean;
  theme: TopMenuTheme;
  onDismiss: () => void;
  onShowAhkamUnavailable: (reason: AhkamUnavailableReason) => void;
}

export function TopMenuMoreSheet({
  open,
  theme,
  onDismiss,
  onShowAhkamUnavailable,
}: TopMenuMoreSheetProps) {
  const progressValue = useDailyProgress();
  const { isSpread: canUseWideLayout } = useResponsiveLayout();
  const [bookViewModeValue, setBookViewModeValue] = useAtom(bookViewMode);
  const [showBottomMenu, setBottomMenu] = useAtom(bottomMenuState);
  const [audioVisible, setAudioVisible] = useAtom(audioPlayerVisible);
  const [ahkamVisible, setAhkamVisible] = useAtom(ahkamPanelVisible);
  const mushafRiwayaValue = useAtomValue(mushafRiwaya);
  const ahkamEnabled = useAtomValue(mushafAhkamEnabled);
  const ahkamAvailability = getAhkamAvailability(
    resolveMushafLayout(mushafRiwayaValue),
    ahkamEnabled,
  );
  const [rawPinned, setPinnedActions] = useAtom(pinnedTopMenuActions);
  const dismissTopMenu = useSetAtom(topMenuState);

  const pinnedIds = sanitizePinnedActions(rawPinned);
  const limitReached = pinnedIds.length >= MAX_PINNED_TOP_MENU_ACTIONS;
  const progressPercent = `${Math.round(progressValue * 100)}%`;

  const handleTogglePin = (id: TopMenuActionId) => {
    const result = togglePinnedAction(pinnedIds, id);
    if (result.limitReached) return;
    triggerSelectionHaptic();
    setPinnedActions(result.next);
  };

  const resolveLabel = (id: TopMenuActionId, defaultLabel: string) => {
    if (id === 'fullscreen') {
      return showBottomMenu ? 'وضع ملء الشاشة' : 'إظهار الشريط السفلي';
    }
    return defaultLabel;
  };

  const resolveValueText = (id: TopMenuActionId): string | null => {
    if (id === 'tracker') return progressPercent;
    if (id === 'audio' && audioVisible) return 'قيد التشغيل';
    if (id === 'ahkam') {
      if (ahkamAvailability === 'unsupported') return 'غير متاح';
      if (ahkamAvailability === 'disabled') return 'متوقف';
      if (ahkamVisible) return 'ظاهر';
    }
    return null;
  };

  return (
    <NativeBottomSheet
      isPresented={open}
      onDismiss={onDismiss}
      containerColor={theme.cardColor}
      snapPoints={['half']}
    >
      <View style={styles.sheetContainer}>
        <View style={styles.sheetHeader}>
          <ThemedText style={[styles.sheetTitle, { color: theme.primaryText }]}>
            خيارات القراءة
          </ThemedText>
          <ThemedText
            style={[styles.sheetSubtitle, { color: theme.mutedText }]}
          >
            {`${pinnedIds.length} / ${MAX_PINNED_TOP_MENU_ACTIONS} مثبّت في الشريط العلوي`}
          </ThemedText>
        </View>

        {canUseWideLayout ? (
          <View
            style={[
              styles.bookViewBlock,
              { borderBottomColor: theme.hairlineColor },
            ]}
          >
            <ThemedText
              style={[styles.bookViewLabel, { color: theme.mutedText }]}
            >
              عرض الكتاب
            </ThemedText>
            <View style={styles.bookViewRow} accessibilityRole="radiogroup">
              {BOOK_VIEW_MODES.map((mode, idx) => {
                const active = bookViewModeValue === mode;
                return (
                  <Pressable
                    key={mode}
                    onPress={() => {
                      triggerSelectionHaptic();
                      setBookViewModeValue(mode);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    style={({ pressed }) => [
                      styles.bookViewPill,
                      {
                        backgroundColor: active
                          ? theme.accentColor
                          : 'transparent',
                        borderColor: active
                          ? theme.accentColor
                          : theme.hairlineColor,
                        opacity: pressed ? 0.72 : 1,
                      },
                    ]}
                  >
                    <ThemedText
                      numberOfLines={1}
                      style={[
                        styles.bookViewPillText,
                        { color: active ? '#ffffff' : theme.primaryText },
                      ]}
                    >
                      {BOOK_VIEW_LABELS[idx]}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        <ScrollView
          style={styles.sheetScroll}
          showsVerticalScrollIndicator={false}
        >
          {TOP_MENU_ACTIONS.map((action, index) => {
            const isLast = index === TOP_MENU_ACTIONS.length - 1;
            const isPinned = pinnedIds.includes(action.id);
            const pinDisabled = !isPinned && limitReached;
            const label = resolveLabel(action.id, action.label);
            const valueText = resolveValueText(action.id);
            const isAhkamUnavailable =
              action.id === 'ahkam' && ahkamAvailability !== 'available';

            return (
              <View
                key={action.id}
                style={[
                  styles.sheetRow,
                  isLast && styles.sheetRowLast,
                  { borderBottomColor: theme.hairlineColor },
                ]}
              >
                <Pressable
                  onPress={() =>
                    executeTopMenuAction(action.id, {
                      dismissTopMenu,
                      setBottomMenu,
                      setAudioVisible,
                      setAhkamVisible,
                      ahkamAvailability,
                      onShowAhkamUnavailable,
                      onBeforeExecute: onDismiss,
                    })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  accessibilityHint={
                    isAhkamUnavailable
                      ? 'اضغط لمعرفة سبب عدم توفر دليل الأحكام'
                      : action.accessibilityHint
                  }
                  accessibilityState={
                    isAhkamUnavailable ? { disabled: true } : undefined
                  }
                  style={({ pressed }) => [
                    styles.sheetRowAction,
                    {
                      opacity: isAhkamUnavailable
                        ? pressed
                          ? 0.35
                          : 0.48
                        : pressed
                          ? 0.65
                          : 1,
                    },
                  ]}
                >
                  <View style={styles.sheetRowLeading}>
                    {renderTopMenuActionIcon(action.id, {
                      size: 20,
                      color: theme.iconColor,
                      showBottomMenu,
                      audioVisible,
                      ahkamVisible,
                      ahkamAvailability,
                      progressValue,
                      progressTrack: theme.progressTrack,
                    })}
                    <ThemedText
                      style={[
                        styles.sheetRowLabel,
                        { color: theme.primaryText },
                      ]}
                    >
                      {label}
                    </ThemedText>
                  </View>
                  {valueText ? (
                    <ThemedText
                      style={[styles.sheetRowValue, { color: theme.mutedText }]}
                    >
                      {valueText}
                    </ThemedText>
                  ) : null}
                </Pressable>

                <Pressable
                  onPress={() => handleTogglePin(action.id)}
                  disabled={pinDisabled}
                  hitSlop={4}
                  accessibilityRole="button"
                  accessibilityLabel={
                    isPinned
                      ? `إلغاء تثبيت ${label}`
                      : `تثبيت ${label} في الشريط العلوي`
                  }
                  accessibilityState={{
                    selected: isPinned,
                    disabled: pinDisabled,
                  }}
                  style={({ pressed }) => [
                    styles.pinButton,
                    {
                      backgroundColor: isPinned
                        ? theme.actionButtonBackground
                        : 'transparent',
                      borderColor: isPinned
                        ? theme.accentColor + '55'
                        : theme.hairlineColor,
                      opacity: pinDisabled ? 0.35 : pressed ? 0.65 : 1,
                    },
                  ]}
                >
                  <PushPinIcon
                    size={18}
                    weight={isPinned ? 'fill' : 'regular'}
                    color={isPinned ? theme.accentColor : theme.mutedText}
                  />
                </Pressable>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </NativeBottomSheet>
  );
}
