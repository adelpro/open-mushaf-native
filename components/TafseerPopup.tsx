import React, { Suspense } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
} from 'react-native';

import { NativeBottomSheet } from '@/components/ui';
import { Colors } from '@/constants/Colors';

import { Tafseer } from './Tafseer';

/**
 * Shared props connecting the parent overlay coordinates to this popup component.
 */
type Props = {
  /** Trigger declaring if the popup is visibly snapped open. */
  show: boolean;
  /** Modifier hook for flipping the `show` boolean. */
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  /** Focus Aya ID. */
  aya: number;
  /** Focus Surah ID. */
  surah: number;
};

/**
 * A native bottom sheet drawer wrapping the `<Tafseer />` content view.
 * Renders `@expo/ui`'s `BottomSheet` (SwiftUI/Jetpack Compose) on iOS/Android
 * and a modal drawer fallback on Web.
 */
export function TafseerPopup({ show, setShow, aya, surah }: Props) {
  const colorScheme = useColorScheme();
  const { height: windowHeight } = useWindowDimensions();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const backgroundColor = Colors[colorScheme ?? 'light'].background;

  if (!show) return null;

  return (
    <NativeBottomSheet
      isPresented={show}
      onDismiss={() => setShow(false)}
      containerColor={backgroundColor}
      snapPoints={['half', 'full']}
    >
      <ScrollView
        style={{ maxHeight: Math.round(windowHeight * 0.72) }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Suspense
          fallback={<ActivityIndicator size="large" color={tintColor} />}
        >
          <Tafseer
            aya={aya}
            surah={surah}
            onRequestClose={() => setShow(false)}
          />
        </Suspense>
      </ScrollView>
    </NativeBottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: 2,
    paddingBottom: 16,
  },
});
