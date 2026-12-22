import { useCallback, useEffect, useState } from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet } from 'react-native';

import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors, useOrientation } from '@/hooks';
import { ListTabs } from '@/types';
import { webKeyActivationProps } from '@/utils/keyboardActivation';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';

import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

/**
 * Navigation state hooks mapping to available tabs.
 */
type Props = {
  /** Setter modifying the global view context. */
  setActiveTab: (tab: ListTabs) => void;
  /** Active selected key. */
  activeTab: ListTabs;
  /** Whether to pad the top safe-area inset (disabled when rendered below a screen header). */
  includeTopInset?: boolean;
};

type TabLayout = {
  x: number;
  width: number;
};

const TAB_INSET_MAX = 24;
const TAB_SLIDE_DURATION_MS = 220;

/**
 * Two labelled tabs sharing one measured underline. The underline slides
 * between the Surah and Juz tabs instead of each tab painting its own border,
 * following Open UI Snippets 035 (icon tabs with a moving underline).
 */
export function TopTabs({
  activeTab,
  setActiveTab,
  includeTopInset = true,
}: Props) {
  const { primaryColor, textColor, iconColor } = useColors();
  const { top, left, right } = useSafeAreaInsets();
  const { isLandscape } = useOrientation();
  const reduceMotion = useReducedMotion() ?? false;
  const [layouts, setLayouts] = useState<Partial<Record<ListTabs, TabLayout>>>(
    {},
  );
  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);
  const indicatorOpacity = useSharedValue(0);

  const handleTabLayout = useCallback(
    (tab: ListTabs, event: LayoutChangeEvent) => {
      const { x, width } = event.nativeEvent.layout;
      setLayouts((prev) => {
        const current = prev[tab];
        if (
          current &&
          Math.abs(current.x - x) < 0.5 &&
          Math.abs(current.width - width) < 0.5
        ) {
          return prev;
        }
        return { ...prev, [tab]: { x, width } };
      });
    },
    [],
  );

  const activeLayout = layouts[activeTab];

  useEffect(() => {
    if (!activeLayout || activeLayout.width <= 0) {
      indicatorOpacity.value = withTiming(0, {
        duration: reduceMotion ? 0 : 120,
      });
      return;
    }

    const inset = Math.min(TAB_INSET_MAX, activeLayout.width * 0.2);
    const timing = {
      duration: reduceMotion ? 0 : TAB_SLIDE_DURATION_MS,
      easing: Easing.out(Easing.cubic),
    };
    indicatorX.value = withTiming(activeLayout.x + inset, timing);
    indicatorWidth.value = withTiming(
      Math.max(activeLayout.width - inset * 2, 0),
      timing,
    );
    indicatorOpacity.value = withTiming(1, {
      duration: reduceMotion ? 0 : 140,
    });
  }, [
    activeLayout,
    indicatorOpacity,
    indicatorWidth,
    indicatorX,
    reduceMotion,
  ]);

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: indicatorOpacity.value,
    width: indicatorWidth.value,
    transform: [{ translateX: indicatorX.value }],
  }));

  const handleTabPress = (tab: ListTabs) => {
    if (tab === activeTab) return;
    triggerSelectionHaptic();
    setActiveTab(tab);
  };

  const renderTab = (tab: ListTabs, label: string, hint: string) => {
    const isActive = tab === activeTab;
    return (
      <Pressable
        key={tab}
        onPress={() => handleTabPress(tab)}
        {...webKeyActivationProps(() => handleTabPress(tab))}
        onLayout={(event) => handleTabLayout(tab, event)}
        style={({ pressed }) => [styles.tab, pressed && styles.tabPressed]}
        accessibilityLabel={label}
        accessibilityHint={hint}
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
        aria-selected={isActive}
      >
        <ThemedText
          style={[
            styles.tabText,
            {
              color: isActive ? textColor : iconColor,
              fontFamily: isActive ? 'Tajawal_700Bold' : 'Tajawal_500Medium',
            },
          ]}
        >
          {label}
        </ThemedText>
      </Pressable>
    );
  };

  return (
    <ThemedView
      style={[
        styles.container,
        {
          paddingTop: includeTopInset && !isLandscape ? top : 0,
          paddingLeft: left,
          paddingRight: right,
        },
      ]}
    >
      {renderTab('surahs', 'السور', 'اضغط لعرض قائمة السور')}
      {renderTab('juzs', 'الأجزاء', 'اضغط لعرض قائمة الأجزاء')}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.indicator,
          { backgroundColor: primaryColor },
          indicatorStyle,
        ]}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row-reverse',
    paddingVertical: 10,
    position: 'relative',
  },
  tab: {
    flex: 1,
    minHeight: 56,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPressed: {
    opacity: 0.7,
  },
  tabText: {
    fontSize: 24,
    lineHeight: 32,
    textAlign: 'center',
    includeFontPadding: false,
  },
  indicator: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    height: 3,
    borderRadius: 2,
  },
});
