import React from 'react';
import { Modal, StyleSheet, TouchableOpacity } from 'react-native';

import { XIcon } from '@/components/icons';
import { useColors } from '@/hooks';

import { ThemedButton } from './ThemedButton';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

export type AhkamUnavailableReason = 'unsupported' | 'disabled';

interface AhkamUnavailableModalProps {
  reason: AhkamUnavailableReason | null;
  onDismiss: () => void;
}

const COPY_BY_REASON: Record<
  AhkamUnavailableReason,
  { title: string; message: string }
> = {
  unsupported: {
    title: 'أحكام التجويد غير متاحة',
    message:
      'النسخة الحالية من المصحف لا تدعم تلوين أحكام التجويد، لذلك لا يتوفر دليل الألوان لهذا التخطيط.',
  },
  disabled: {
    title: 'ألوان الأحكام متوقفة',
    message:
      'تم إيقاف تلوين أحكام التجويد من الإعدادات. فعّل خيار ألوان الأحكام من صفحة الإعدادات لعرض الدليل.',
  },
};

/**
 * Concise Arabic modal shown when the user taps the Ahkam TopMenu action on a
 * layout without ahkam data or while ahkam coloring is disabled in Settings.
 */
export function AhkamUnavailableModal({
  reason,
  onDismiss,
}: AhkamUnavailableModalProps) {
  const { cardColor, iconColor, textColor } = useColors();
  const copy = reason ? COPY_BY_REASON[reason] : null;

  return (
    <Modal
      animationType="fade"
      transparent
      visible={reason !== null}
      onRequestClose={onDismiss}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onDismiss}
      >
        <ThemedView
          style={[styles.content, { backgroundColor: cardColor }]}
          onStartShouldSetResponder={() => true}
        >
          <ThemedView style={[styles.header, { backgroundColor: cardColor }]}>
            <ThemedText style={[styles.title, { color: textColor }]}>
              {copy?.title ?? ''}
            </ThemedText>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onDismiss}
              accessibilityRole="button"
              accessibilityLabel="إغلاق"
            >
              <XIcon size={22} color={iconColor} />
            </TouchableOpacity>
          </ThemedView>

          <ThemedText style={[styles.message, { color: textColor }]}>
            {copy?.message ?? ''}
          </ThemedText>

          <ThemedButton
            inline
            variant="primary"
            onPress={onDismiss}
            style={styles.button}
          >
            حسناً
          </ThemedButton>
        </ThemedView>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  content: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 12,
    padding: 16,
    elevation: 5,
    alignSelf: 'center',
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
    opacity: 0.88,
  },
  button: {
    alignSelf: 'flex-end',
    minWidth: 100,
  },
});
