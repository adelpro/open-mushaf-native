import React from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomSheet as ExpoBottomSheet, RNHostView } from '@expo/ui';

export type NativeBottomSheetProps = {
  isPresented: boolean;
  onDismiss: () => void;
  children: React.ReactNode;
  containerColor?: string;
  showDragIndicator?: boolean;
  snapPoints?: ('half' | 'full' | { fraction: number } | { height: number })[];
  testID?: string;
};

/**
 * Native SwiftUI / Jetpack Compose ModalBottomSheet via `@expo/ui`.
 * Wraps React Native children in `RNHostView` so they measure properly inside
 * native SwiftUI/Compose layout containers.
 */
export function NativeBottomSheet({
  isPresented,
  onDismiss,
  children,
  containerColor,
  showDragIndicator = true,
  snapPoints = ['half', 'full'],
  testID,
}: NativeBottomSheetProps) {
  return (
    <ExpoBottomSheet
      isPresented={isPresented}
      onDismiss={onDismiss}
      showDragIndicator={showDragIndicator}
      snapPoints={snapPoints}
      containerColor={containerColor}
      contentPadding={{ top: 8, bottom: 16, left: 12, right: 12 }}
      testID={testID}
    >
      <RNHostView matchContents={{ vertical: true }} style={{ width: '100%' }}>
        <View style={styles.inner}>{children}</View>
      </RNHostView>
    </ExpoBottomSheet>
  );
}

const styles = StyleSheet.create({
  inner: {
    width: '100%',
  },
});
