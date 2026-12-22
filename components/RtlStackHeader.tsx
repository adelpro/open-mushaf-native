import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowRightIcon, BookOpenIcon } from '@/components/icons';
import { useAppColorScheme, useColors, useResponsiveLayout } from '@/hooks';
import { layoutDirectionStyle } from '@/utils/layoutDirection';

import { ThemedText } from './ThemedText';

export interface RtlStackHeaderProps {
  navigation: {
    canGoBack: () => boolean;
    goBack: () => void;
  };
  route: {
    name: string;
  };
  options: {
    title?: string;
    headerTitle?: unknown;
    headerBackVisible?: boolean;
    headerRight?: (props: {
      tintColor?: string;
      canGoBack?: boolean;
    }) => React.ReactNode;
  };
  back?: {
    title?: string;
    href?: string;
  };
}

/**
 * Custom RTL-locked stack header for all NativeStack screens.
 *
 * `open-quran-view/view/rn` forces `I18nManager.forceRTL(false)` at module load,
 * which flips Android's native toolbar back into LTR (back arrow & title on the left).
 * Rendering a JS header with explicit `direction: 'ltr'` + `flexDirection: 'row-reverse'`
 * keeps the back arrow and title consistently on the physical right across Android,
 * iOS, and Web.
 */
export function RtlStackHeader({
  navigation,
  route,
  options,
  back,
}: RtlStackHeaderProps) {
  const insets = useSafeAreaInsets();
  const colorScheme = useAppColorScheme();
  const router = useRouter();
  const { cardColor, primaryColor, textColor } = useColors();
  const { contentMaxWidth } = useResponsiveLayout();

  const title =
    typeof options.headerTitle === 'string'
      ? options.headerTitle
      : (options.title ?? route.name);

  const canGoBack = Boolean(back) || navigation.canGoBack();
  const showBack =
    options.headerBackVisible !== false &&
    (canGoBack || route.name === 'downloads');
  const showMushafReturn =
    options.headerBackVisible !== false &&
    !canGoBack &&
    (route.name === 'search' || route.name === 'navigation');

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const bgColor = colorScheme === 'dark' ? '#121212' : cardColor;
  const borderColor =
    colorScheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingTop: insets.top,
          backgroundColor: bgColor,
          borderBottomColor: borderColor,
        },
      ]}
    >
      <View style={[styles.bar, { maxWidth: contentMaxWidth }]}>
        {showBack ? (
          <Pressable
            onPress={handleBack}
            hitSlop={8}
            style={({ pressed }) => [
              styles.backButton,
              { opacity: pressed ? 0.6 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="رجوع"
          >
            <ArrowRightIcon size={22} color={textColor} />
          </Pressable>
        ) : showMushafReturn ? (
          <Pressable
            onPress={() => router.navigate('/')}
            hitSlop={8}
            style={({ pressed }) => [
              styles.mushafReturnButton,
              {
                borderColor: primaryColor + '33',
                backgroundColor: primaryColor + '14',
                opacity: pressed ? 0.7 : 1,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="العودة إلى المصحف"
          >
            <BookOpenIcon size={18} color={primaryColor} weight="fill" />
            <ThemedText
              style={[styles.mushafReturnLabel, { color: primaryColor }]}
            >
              المصحف
            </ThemedText>
          </Pressable>
        ) : (
          <View style={styles.backSpacer} />
        )}

        <ThemedText
          numberOfLines={1}
          style={[styles.title, { color: textColor }]}
        >
          {title}
        </ThemedText>

        {options.headerRight ? (
          <View style={styles.rightSlot}>
            {options.headerRight({ tintColor: textColor, canGoBack })}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  bar: {
    height: 56,
    width: '100%',
    alignSelf: 'center',
    ...layoutDirectionStyle('ltr'),
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  backButton: {
    minWidth: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  backSpacer: {
    width: 12,
  },
  mushafReturnButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  mushafReturnLabel: {
    fontFamily: 'Tajawal_700Bold',
    fontSize: 14,
    includeFontPadding: false,
  },
  title: {
    flex: 1,
    paddingHorizontal: 8,
    fontFamily: 'Tajawal_700Bold',
    fontSize: 19,
    textAlign: 'right',
    writingDirection: 'rtl',
    includeFontPadding: false,
  },
  rightSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
});
