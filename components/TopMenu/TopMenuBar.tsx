/**
 * TopMenu single-row hairline bar: tappable Surah · Juz · Page context and
 * three icon-only actions (Audio, Search, More).
 */
import React from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';

import { router } from 'expo-router';
import { useSetAtom } from 'jotai/react';

import type { AhkamUnavailableReason } from '@/components/AhkamUnavailableModal';
import { topMenuState } from '@/jotai/atoms';

import { TopMenuActions } from './Actions';
import { styles } from './styles';
import { TopMenuTheme } from './theme';
import { MushafContext } from './useMushafContext';

interface TopMenuBarProps {
  context: MushafContext;
  theme: TopMenuTheme;
  onOpenMore: () => void;
  onShowAhkamUnavailable: (reason: AhkamUnavailableReason) => void;
}

export function TopMenuBar({
  context,
  theme,
  onOpenMore,
  onShowAhkamUnavailable,
}: TopMenuBarProps) {
  const compact = useWindowDimensions().width < 380;
  const dismiss = useSetAtom(topMenuState);
  const juzLabel = `الجزء ${context.juzOrdinalName}`;

  return (
    <View style={[styles.topMenu, theme.barContainerStyle]}>
      <Pressable
        onPress={() => {
          dismiss(false);
          router.push('/navigation');
        }}
        accessibilityRole="button"
        accessibilityLabel={`${context.surahDisplayName}، ${juzLabel}، الصفحة ${context.currentPage}`}
        accessibilityHint="اضغط للتنقل بين السور والصفحات"
        style={({ pressed }) => [
          styles.contextTrigger,
          { opacity: pressed ? 0.65 : 1 },
        ]}
      >
        <Text
          style={[
            styles.surahName,
            compact && styles.surahNameCompact,
            { color: theme.primaryText },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.72}
          accessibilityRole="header"
        >
          {context.surahDisplayName}
        </Text>
        <Text
          style={[
            styles.metaCaption,
            compact && styles.metaCaptionCompact,
            { color: theme.mutedText },
          ]}
          numberOfLines={1}
        >
          {`${juzLabel} · ص ${context.currentPage}`}
        </Text>
      </Pressable>

      <TopMenuActions
        theme={theme}
        onOpenMore={onOpenMore}
        onShowAhkamUnavailable={onShowAhkamUnavailable}
      />
    </View>
  );
}
