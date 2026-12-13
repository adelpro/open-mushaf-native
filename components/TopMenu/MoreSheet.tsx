/**
 * Bottom sheet opened from TopMenu's More (···) action for Daily Tracker
 * progress and Fullscreen toggle.
 */
import React from 'react';
import { Pressable, View } from 'react-native';

import { router } from 'expo-router';
import { useAtom } from 'jotai/react';
import {
  ArrowsInSimpleIcon,
  ArrowsOutSimpleIcon,
  CheckIcon,
} from 'phosphor-react-native';
import * as Progress from 'react-native-progress';

import { ThemedText } from '@/components/ThemedText';
import { NativeBottomSheet } from '@/components/ui';
import { bottomMenuState } from '@/jotai/atoms';

import { styles } from './styles';
import { TopMenuTheme } from './theme';
import { useDailyProgress } from './useDailyProgress';

interface TopMenuMoreSheetProps {
  open: boolean;
  isTemporary: boolean;
  theme: TopMenuTheme;
  onDismiss: () => void;
}

export function TopMenuMoreSheet({
  open,
  isTemporary,
  theme,
  onDismiss,
}: TopMenuMoreSheetProps) {
  const progressValue = useDailyProgress();
  const [showBottomMenu, setBottomMenu] = useAtom(bottomMenuState);
  const progressPercent = `${Math.round(progressValue * 100)}%`;

  return (
    <NativeBottomSheet
      isPresented={open}
      onDismiss={onDismiss}
      containerColor={theme.cardColor}
      snapPoints={['half']}
    >
      <View style={styles.sheetContainer}>
        <ThemedText style={[styles.sheetTitle, { color: theme.primaryText }]}>
          خيارات القراءة
        </ThemedText>

        {!isTemporary && (
          <Pressable
            onPress={() => {
              onDismiss();
              router.push('/tracker');
            }}
            accessibilityRole="button"
            accessibilityLabel="الورد اليومي"
            accessibilityHint="اضغط لفتح متتبع الورد اليومي"
            style={({ pressed }) => [
              styles.sheetRow,
              {
                borderBottomColor: theme.hairlineColor,
                opacity: pressed ? 0.65 : 1,
              },
            ]}
          >
            <View style={styles.sheetRowLeading}>
              <View style={styles.progressContainer}>
                <Progress.Circle
                  size={22}
                  progress={progressValue}
                  color={theme.iconColor}
                  showsText={false}
                  thickness={3}
                  borderWidth={0}
                  unfilledColor={theme.progressTrack}
                />
                {progressValue === 1 && (
                  <View style={styles.checkmarkContainer}>
                    <CheckIcon
                      size={12}
                      weight="bold"
                      color={theme.iconColor}
                    />
                  </View>
                )}
              </View>
              <ThemedText
                style={[styles.sheetRowLabel, { color: theme.primaryText }]}
              >
                الورد اليومي
              </ThemedText>
            </View>
            <ThemedText
              style={[styles.sheetRowValue, { color: theme.mutedText }]}
            >
              {progressPercent}
            </ThemedText>
          </Pressable>
        )}

        <Pressable
          onPress={() => {
            setBottomMenu((state) => !state);
            onDismiss();
          }}
          accessibilityRole="button"
          accessibilityLabel={
            showBottomMenu ? 'وضع ملء الشاشة' : 'إظهار القائمة السفلية'
          }
          accessibilityState={{ expanded: showBottomMenu }}
          style={({ pressed }) => [
            styles.sheetRow,
            styles.sheetRowLast,
            { opacity: pressed ? 0.65 : 1 },
          ]}
        >
          <View style={styles.sheetRowLeading}>
            {showBottomMenu ? (
              <ArrowsOutSimpleIcon size={20} color={theme.iconColor} />
            ) : (
              <ArrowsInSimpleIcon size={20} color={theme.iconColor} />
            )}
            <ThemedText
              style={[styles.sheetRowLabel, { color: theme.primaryText }]}
            >
              {showBottomMenu ? 'وضع ملء الشاشة' : 'إظهار الشريط السفلي'}
            </ThemedText>
          </View>
        </Pressable>
      </View>
    </NativeBottomSheet>
  );
}
