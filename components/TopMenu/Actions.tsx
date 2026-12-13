/**
 * Icon-only action cluster for TopMenu: Audio, Search, and More (···).
 */
import React from 'react';
import { Pressable, View } from 'react-native';

import { router } from 'expo-router';
import { useAtom, useSetAtom } from 'jotai/react';
import {
  DotsThreeIcon,
  HeadphonesIcon,
  MagnifyingGlassIcon,
} from 'phosphor-react-native';

import { audioPlayerVisible, topMenuState } from '@/jotai/atoms';

import { styles } from './styles';
import { TopMenuTheme } from './theme';

const ICON_SIZE = 20;

interface TopMenuActionsProps {
  theme: TopMenuTheme;
  onOpenMore: () => void;
}

export function TopMenuActions({ theme, onOpenMore }: TopMenuActionsProps) {
  const dismiss = useSetAtom(topMenuState);
  const [audioVisible, setAudioVisible] = useAtom(audioPlayerVisible);

  return (
    <View style={styles.actionsSection}>
      <Pressable
        onPress={() => {
          dismiss(false);
          setAudioVisible((prev) => !prev);
        }}
        accessibilityRole="button"
        accessibilityLabel="مشغل التلاوة"
        accessibilityHint="اضغط لإظهار أو إخفاء مشغل التلاوة"
        accessibilityState={{ expanded: audioVisible }}
        style={({ pressed }) => [
          styles.iconButton,
          {
            backgroundColor: audioVisible
              ? theme.actionButtonBackground
              : 'transparent',
            opacity: pressed ? 0.65 : 1,
          },
        ]}
      >
        <HeadphonesIcon
          size={ICON_SIZE}
          weight={audioVisible ? 'fill' : 'regular'}
          color={theme.iconColor}
        />
      </Pressable>

      <Pressable
        onPress={() => {
          dismiss(false);
          router.push('/search');
        }}
        accessibilityRole="button"
        accessibilityLabel="البحث"
        accessibilityHint="اضغط لفتح صفحة البحث في القرآن"
        style={({ pressed }) => [
          styles.iconButton,
          { opacity: pressed ? 0.65 : 1 },
        ]}
      >
        <MagnifyingGlassIcon size={ICON_SIZE} color={theme.iconColor} />
      </Pressable>

      <Pressable
        onPress={() => {
          dismiss(false);
          onOpenMore();
        }}
        accessibilityRole="button"
        accessibilityLabel="المزيد"
        accessibilityHint="اضغط لعرض التقدم ووضع ملء الشاشة"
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
