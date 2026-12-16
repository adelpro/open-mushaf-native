import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useResponsiveLayout } from '@/hooks';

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
 * Safe-area-aware native modal bottom sheet for secondary pickers and changelogs.
 * Avoids `@expo/ui` Compose `ModalBottomSheet` 0-height collapse on Android.
 */
export function NativeBottomSheet({
  isPresented,
  onDismiss,
  children,
  containerColor = '#ffffff',
  showDragIndicator = true,
  testID,
}: NativeBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { contentMaxWidth } = useResponsiveLayout();

  if (!isPresented) return null;

  return (
    <Modal
      visible={isPresented}
      transparent
      statusBarTranslucent
      animationType="slide"
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop} testID={testID}>
        <Pressable
          style={styles.scrim}
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel="إغلاق"
        />
        <View
          style={[
            styles.sheet,
            { maxWidth: contentMaxWidth },
            {
              backgroundColor: containerColor,
              paddingBottom: Math.max(insets.bottom, 16) + 8,
            },
          ]}
        >
          {showDragIndicator ? <View style={styles.handle} /> : null}
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  scrim: {
    flex: 1,
  },
  sheet: {
    width: '100%',
    alignSelf: 'center',
    direction: 'rtl',
    maxHeight: '85%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  handle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(128, 128, 128, 0.45)',
    alignSelf: 'center',
    marginBottom: 10,
  },
});
