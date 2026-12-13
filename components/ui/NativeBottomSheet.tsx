import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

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
 * Web & fallback modal bottom sheet matching the `@expo/ui` `BottomSheet` API.
 */
export function NativeBottomSheet({
  isPresented,
  onDismiss,
  children,
  containerColor = '#ffffff',
  showDragIndicator = true,
  testID,
}: NativeBottomSheetProps) {
  if (!isPresented) return null;

  return (
    <Modal
      visible={isPresented}
      transparent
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
        <View style={[styles.sheet, { backgroundColor: containerColor }]}>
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
    maxHeight: '85%',
    width: '100%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 20,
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
