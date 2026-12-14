import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  BookOpenIcon,
  CodeIcon,
  GitBranchIcon,
  HashIcon,
  InfoIcon,
  MagnifyingGlassIcon,
  TextTIcon,
} from 'phosphor-react-native';

import { useColors } from '@/hooks';
import { SearchOptions } from '@/types';

import { ThemedButton } from './ThemedButton';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

interface SearchAdvancedOptionsProps {
  advancedOptions: SearchOptions;
  toggleOption: (_option: keyof SearchOptions) => void;
}

export function SearchAdvancedOptions({
  advancedOptions,
  toggleOption,
}: SearchAdvancedOptionsProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const {
    cardColor,
    backgroundColor,
    iconColor,
    textColor,
    primaryColor,
    dangerColor,
    hairlineColor,
  } = useColors();

  // The pill surface must follow the theme; a hardcoded white background left the
  // themed label text invisible in dark mode.
  const themedOption = {
    backgroundColor: cardColor,
    borderColor: hairlineColor,
  };

  return (
    <ThemedView
      style={[
        styles.container,
        { backgroundColor: cardColor, borderColor: hairlineColor },
      ]}
    >
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <ThemedView
            style={[styles.modalContent, { backgroundColor: cardColor }]}
          >
            <View
              style={[
                styles.modalHeader,
                {
                  borderBottomColor: hairlineColor,
                  backgroundColor,
                },
              ]}
            >
              <ThemedText style={[styles.modalTitle, { color: textColor }]}>
                إرشادات البحث المتقدم
              </ThemedText>
            </View>

            <ScrollView
              style={styles.modalBody}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.helpItem}>
                <View
                  style={[
                    styles.helpIconContainer,
                    { backgroundColor: primaryColor + '16' },
                  ]}
                >
                  <HashIcon size={16} color={primaryColor} />
                </View>
                <View style={styles.helpTextContainer}>
                  <ThemedText style={[styles.helpTitle, { color: textColor }]}>
                    النطاق (Range)
                  </ThemedText>
                  <ThemedText style={[styles.helpDesc, { color: iconColor }]}>
                    اكتب 2:255 أو 1:1-7 للبحث في آيات محددة.
                  </ThemedText>
                </View>
              </View>

              <View style={styles.helpItem}>
                <View
                  style={[
                    styles.helpIconContainer,
                    { backgroundColor: primaryColor + '16' },
                  ]}
                >
                  <GitBranchIcon size={16} color={primaryColor} />
                </View>
                <View style={styles.helpTextContainer}>
                  <ThemedText style={[styles.helpTitle, { color: textColor }]}>
                    المنطق (Logic)
                  </ThemedText>
                  <ThemedText style={[styles.helpDesc, { color: iconColor }]}>
                    + (إجباري)، - (مستبعد)، | (أو) مثل: +موسى -فرعون.
                  </ThemedText>
                </View>
              </View>

              <View style={styles.helpItem}>
                <View
                  style={[
                    styles.helpIconContainer,
                    { backgroundColor: dangerColor + '16' },
                  ]}
                >
                  <CodeIcon size={16} color={dangerColor} />
                </View>
                <View style={styles.helpTextContainer}>
                  <ThemedText style={[styles.helpTitle, { color: textColor }]}>
                    النمط (Regex)
                  </ThemedText>
                  <ThemedText style={[styles.helpDesc, { color: iconColor }]}>
                    فعّل زر Regex للبحث المتقدم بالتعابير النمطية. (يلغي تفعيل
                    الخيارات الأخرى)
                  </ThemedText>
                  <View
                    style={[
                      styles.exampleBox,
                      {
                        backgroundColor: dangerColor + '12',
                        borderLeftColor: dangerColor,
                      },
                    ]}
                  >
                    <ThemedText
                      style={[styles.exampleText, { color: dangerColor }]}
                    >
                      مثال: ^الحمد لله.*العالمين$
                    </ThemedText>
                  </View>
                </View>
              </View>

              <View style={styles.helpItem}>
                <View
                  style={[
                    styles.helpIconContainer,
                    { backgroundColor: primaryColor + '16' },
                  ]}
                >
                  <BookOpenIcon size={16} color={primaryColor} />
                </View>
                <View style={styles.helpTextContainer}>
                  <ThemedText style={[styles.helpTitle, { color: textColor }]}>
                    الدلالة (Semantic)
                  </ThemedText>
                  <ThemedText style={[styles.helpDesc, { color: iconColor }]}>
                    فعّل زر الدلالي للبحث بالمعاني المتقاربة.
                  </ThemedText>
                </View>
              </View>

              <View style={styles.helpItem}>
                <View
                  style={[
                    styles.helpIconContainer,
                    { backgroundColor: primaryColor + '16' },
                  ]}
                >
                  <TextTIcon size={16} color={primaryColor} />
                </View>
                <View style={styles.helpTextContainer}>
                  <ThemedText style={[styles.helpTitle, { color: textColor }]}>
                    الإنجليزية (English)
                  </ThemedText>
                  <ThemedText style={[styles.helpDesc, { color: iconColor }]}>
                    اكتب بالإنجليزية بالصوتيات (Bismillah) أو بالمعنى
                    (Paradise).
                  </ThemedText>
                </View>
              </View>
            </ScrollView>

            <View
              style={[styles.modalFooter, { borderTopColor: hairlineColor }]}
            >
              <ThemedButton
                variant="primary"
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                حسناً
              </ThemedButton>
            </View>
          </ThemedView>
        </View>
      </Modal>

      <View style={[styles.header, { borderBottomColor: hairlineColor }]}>
        <View style={styles.headerLeft}>
          <MagnifyingGlassIcon size={18} color={primaryColor} />
          <ThemedText style={[styles.headerTitle, { color: primaryColor }]}>
            خيارات البحث
          </ThemedText>
        </View>
        <Pressable
          onPress={() => setModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="إرشادات البحث"
          hitSlop={10}
          style={styles.infoButton}
        >
          <InfoIcon size={20} color={primaryColor} />
        </Pressable>
      </View>

      <View style={styles.section}>
        <View style={styles.optionsRow}>
          <Pressable
            style={[
              styles.optionButton,
              themedOption,
              advancedOptions.lemma && {
                backgroundColor: primaryColor + '16',
                borderColor: primaryColor,
              },
              advancedOptions.isRegex && styles.optionDisabled,
            ]}
            onPress={() => !advancedOptions.isRegex && toggleOption('lemma')}
            disabled={advancedOptions.isRegex}
          >
            <ThemedText
              style={[
                styles.optionLabel,
                advancedOptions.lemma && {
                  color: primaryColor,
                  fontFamily: 'Tajawal_700Bold',
                },
                advancedOptions.isRegex && styles.optionDisabledText,
              ]}
            >
              الصيغة
            </ThemedText>
          </Pressable>

          <Pressable
            style={[
              styles.optionButton,
              themedOption,
              advancedOptions.root && {
                backgroundColor: primaryColor + '16',
                borderColor: primaryColor,
              },
              advancedOptions.isRegex && styles.optionDisabled,
            ]}
            onPress={() => !advancedOptions.isRegex && toggleOption('root')}
            disabled={advancedOptions.isRegex}
          >
            <ThemedText
              style={[
                styles.optionLabel,
                advancedOptions.root && {
                  color: primaryColor,
                  fontFamily: 'Tajawal_700Bold',
                },
                advancedOptions.isRegex && styles.optionDisabledText,
              ]}
            >
              الجذر
            </ThemedText>
          </Pressable>

          <Pressable
            style={[
              styles.optionButton,
              themedOption,
              advancedOptions.fuzzy && {
                backgroundColor: primaryColor + '16',
                borderColor: primaryColor,
              },
              advancedOptions.isRegex && styles.optionDisabled,
            ]}
            onPress={() => !advancedOptions.isRegex && toggleOption('fuzzy')}
            disabled={advancedOptions.isRegex}
          >
            <ThemedText
              style={[
                styles.optionLabel,
                advancedOptions.fuzzy && {
                  color: primaryColor,
                  fontFamily: 'Tajawal_700Bold',
                },
                advancedOptions.isRegex && styles.optionDisabledText,
              ]}
            >
              التقريب
            </ThemedText>
          </Pressable>

          <Pressable
            style={[
              styles.optionButton,
              themedOption,
              advancedOptions.semantic && {
                backgroundColor: primaryColor + '16',
                borderColor: primaryColor,
              },
              advancedOptions.isRegex && styles.optionDisabled,
            ]}
            onPress={() => !advancedOptions.isRegex && toggleOption('semantic')}
            disabled={advancedOptions.isRegex}
          >
            <ThemedText
              style={[
                styles.optionLabel,
                advancedOptions.semantic && {
                  color: primaryColor,
                  fontFamily: 'Tajawal_700Bold',
                },
                advancedOptions.isRegex && styles.optionDisabledText,
              ]}
            >
              دلالي
            </ThemedText>
          </Pressable>
        </View>

        <View style={[styles.divider, { backgroundColor: hairlineColor }]} />

        <View style={styles.regexContainer}>
          <Pressable
            style={[
              styles.regexButton,
              {
                backgroundColor: advancedOptions.isRegex
                  ? dangerColor
                  : cardColor,
                borderColor: dangerColor,
              },
            ]}
            onPress={() => toggleOption('isRegex')}
          >
            <CodeIcon
              size={16}
              color={advancedOptions.isRegex ? '#ffffff' : dangerColor}
            />
            <ThemedText
              style={[
                styles.regexText,
                {
                  color: advancedOptions.isRegex ? '#ffffff' : dangerColor,
                },
              ]}
            >
              Regex (تعابير نمطية)
            </ThemedText>
          </Pressable>
          <ThemedText style={[styles.regexHint, { color: iconColor }]}>
            يلغي تفعيل الخيارات الأخرى
          </ThemedText>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 14,
    fontFamily: 'Tajawal_700Bold',
  },
  infoButton: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  optionButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  optionDisabled: {
    opacity: 0.45,
  },
  optionDisabledText: {
    opacity: 0.6,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 16,
  },
  regexContainer: {
    alignItems: 'center',
    gap: 8,
  },
  regexButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  regexText: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  regexHint: {
    fontSize: 12,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '80%',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 5,
  },
  modalHeader: {
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
  },
  modalBody: {
    padding: 20,
  },
  helpItem: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'flex-start',
    gap: 12,
  },
  helpIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpTextContainer: {
    flex: 1,
    gap: 4,
  },
  helpTitle: {
    fontSize: 15,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
  },
  helpDesc: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'left',
  },
  exampleBox: {
    marginTop: 6,
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
  },
  exampleText: {
    fontSize: 13,
    fontFamily: 'monospace',
    textAlign: 'left',
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  closeButton: {
    minWidth: 140,
    width: '60%',
  },
});
