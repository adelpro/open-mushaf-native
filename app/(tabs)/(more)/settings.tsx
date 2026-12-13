import { useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import * as StoreReview from 'expo-store-review';
import { useAtom } from 'jotai/react';
import {
  BellIcon,
  BookOpenIcon,
  ColumnsIcon,
  CompassIcon,
  EyeIcon,
  SlidersHorizontalIcon,
  SpeakerHighIcon,
  SunIcon,
  XIcon,
} from 'phosphor-react-native';
import { ScrollView } from 'react-native-gesture-handler';

import {
  SegmentedControl,
  SegmentedControlWithDisabled,
  Seo,
  ThemedButton,
  ThemedText,
  ThemedView,
} from '@/components';
import { NativeSlider, NativeSwitch } from '@/components/ui';
import {
  READING_THEME_KEYS,
  READING_THEME_LABELS,
  riwayaOptions,
} from '@/constants';
import { useColors } from '@/hooks';
import {
  flipSound,
  hizbNotification,
  mushafContrast,
  mushafRiwaya,
  panGestureSensitivity,
  passengerMotionCuesEnabled,
  readingMode,
  readingTheme,
  showTrackerNotification,
} from '@/jotai/atoms';
import { isWeb, RiwayaByIndice, RiwayaByValue } from '@/utils';
import {
  getReadingModeByIndex,
  getReadingModeIndex,
} from '@/utils/readingMode';
import { clearStorageAndReload } from '@/utils/storage/clearStorage';

export default function SettingsScreen() {
  const [isFlipSoundEnabled, setIsFlipSoundEnabled] = useAtom(flipSound);
  const [showTrackerNotificationValue, setShowTrackerNotificationValue] =
    useAtom(showTrackerNotification);
  const notificationOptions = ['تعطيل', 'حزب', 'جزء'];
  const [HizbNotificationValue, setHizbNotificationValue] =
    useAtom(hizbNotification);
  const { textColor, primaryColor, cardColor, iconColor } = useColors();
  const [mushafContrastValue, setMushafContrastValue] = useAtom(mushafContrast);
  const [panGestureSensitivityValue, setPanGestureSensitivityValue] = useAtom(
    panGestureSensitivity,
  );
  const [passengerMotionCuesEnabledValue, setPassengerMotionCuesEnabledValue] =
    useAtom(passengerMotionCuesEnabled);
  const [mushafRiwayaValue, setMushafRiwayaValue] = useAtom(mushafRiwaya);
  const [readingThemeValue, setReadingThemeValue] = useAtom(readingTheme);
  const [readingModeValue, setReadingModeValue] = useAtom(readingMode);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const readingModeOptions = ['أفقي', 'عمودي'];

  const handleReadingModeSelection = (index: number) => {
    setReadingModeValue(getReadingModeByIndex(index));
  };

  const toggleFlipSoundSwitch = () => {
    setIsFlipSoundEnabled((previousState) => !previousState);
  };

  const toggleTrackerSwitch = () => {
    setShowTrackerNotificationValue((previousState) => !previousState);
  };

  const togglePassengerMotionCuesSwitch = () => {
    setPassengerMotionCuesEnabledValue((previousState) => !previousState);
  };

  const handleHizbNotificationValueChange = (value: number) => {
    if (value === 1 || value === 2) {
      setHizbNotificationValue(value);
      return;
    }

    setHizbNotificationValue(0);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Seo
        title="المصحف المفتوح - الإعدادات"
        description="إعدادات التطبيق - تخصيص المظهر والإشعارات والرواية"
      />
      <Pressable
        style={[
          styles.settingsSection,
          { borderColor: textColor, backgroundColor: cardColor },
        ]}
        onPress={toggleFlipSoundSwitch}
        accessibilityRole="button"
        accessibilityLabel="تفعيل صوت قلب الصفحة"
        accessibilityHint="اضغط لتفعيل أو تعطيل صوت قلب الصفحة"
        accessibilityState={{ selected: isFlipSoundEnabled }}
      >
        <ThemedView style={styles.iconTextContainer}>
          <SpeakerHighIcon
            size={24}
            color={iconColor}
            style={styles.iconStyle}
          />
          <ThemedText
            type="defaultSemiBold"
            style={[styles.itemText, { backgroundColor: cardColor }]}
          >
            صوت قلب الصفحة:
          </ThemedText>
        </ThemedView>
        <NativeSwitch
          value={isFlipSoundEnabled}
          onValueChange={toggleFlipSoundSwitch}
          seedColor={primaryColor}
          accessibilityLabel="تبديل صوت قلب الصفحة"
        />
      </Pressable>

      {/* New Toggle for showDailyHizbCompletedBorder */}
      <Pressable
        style={[
          styles.settingsSection,
          { borderColor: textColor, backgroundColor: cardColor },
        ]}
        onPress={toggleTrackerSwitch}
        accessibilityRole="button"
        accessibilityLabel="تفعيل تنبيه إتمام الورد اليومي"
        accessibilityHint="اضغط لتفعيل أو تعطيل تنبه إتمام الورد اليومي"
        accessibilityState={{
          selected: showTrackerNotificationValue,
        }}
      >
        <ThemedView style={styles.iconTextContainer}>
          <BellIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText
            type="defaultSemiBold"
            style={[styles.itemText, { backgroundColor: cardColor }]}
          >
            تنبيه الورد اليومي:
          </ThemedText>
        </ThemedView>
        <NativeSwitch
          value={showTrackerNotificationValue}
          onValueChange={toggleTrackerSwitch}
          seedColor={primaryColor}
          accessibilityLabel="تنبيه إتمام الحزب اليومي"
        />
      </Pressable>

      <ThemedView
        style={[
          styles.settingsSection,
          styles.columnSection,
          { backgroundColor: cardColor },
        ]}
      >
        <ThemedView
          style={[
            styles.rowContainer,
            styles.iconTextContainer,
            { backgroundColor: cardColor },
          ]}
        >
          <SunIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText type="defaultSemiBold" style={styles.itemText}>
            {` سطوع الوضع الليلي: (${Number(mushafContrastValue * 100).toFixed(0)}%)`}
          </ThemedText>
        </ThemedView>

        <ThemedView
          style={[styles.sliderContainer, { backgroundColor: cardColor }]}
        >
          <NativeSlider
            value={mushafContrastValue}
            min={0.3}
            max={1.0}
            step={0.05}
            onValueChange={setMushafContrastValue}
            seedColor={primaryColor}
            accessibilityLabel="سطوع الوضع الليلي"
          />
        </ThemedView>
      </ThemedView>

      <ThemedView
        style={[
          styles.settingsSection,
          styles.columnSection,
          { backgroundColor: cardColor },
        ]}
      >
        <ThemedView
          style={[
            styles.rowContainer,
            styles.iconTextContainer,
            { backgroundColor: cardColor },
          ]}
        >
          <SlidersHorizontalIcon
            size={24}
            color={iconColor}
            style={styles.iconStyle}
          />
          <ThemedText type="defaultSemiBold" style={styles.itemText}>
            {` حساسية السحب: (${Number(panGestureSensitivityValue).toFixed(1)}x)`}
          </ThemedText>
        </ThemedView>

        <ThemedView
          style={[styles.sliderContainer, { backgroundColor: cardColor }]}
        >
          <NativeSlider
            value={panGestureSensitivityValue}
            min={0.5}
            max={2.0}
            step={0.1}
            onValueChange={setPanGestureSensitivityValue}
            seedColor={primaryColor}
            accessibilityLabel="حساسية السحب"
          />
        </ThemedView>
      </ThemedView>

      <ThemedView
        style={[
          styles.settingsSection,
          styles.columnSection,
          { backgroundColor: cardColor },
        ]}
      >
        <ThemedView
          style={[styles.fullWidthContainer, styles.iconTextContainer]}
        >
          <BellIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText type="defaultSemiBold" style={[styles.itemText]}>
            تفعيل التنبيهات:
          </ThemedText>
        </ThemedView>
        <Pressable style={styles.fullWidth} accessibilityRole="radiogroup">
          <SegmentedControlWithDisabled
            options={notificationOptions}
            initialSelectedIndex={HizbNotificationValue}
            activeColor={primaryColor}
            textColor={primaryColor}
            disabledTextColor={primaryColor}
            onSelectionChange={(index: number) =>
              handleHizbNotificationValueChange(index)
            }
          />
        </Pressable>
      </ThemedView>

      <ThemedView
        style={[
          styles.settingsSection,
          styles.columnSection,
          { backgroundColor: cardColor },
        ]}
      >
        <ThemedView
          style={[
            styles.fullWidthContainer,
            styles.iconTextContainer,
            { backgroundColor: cardColor },
          ]}
        >
          <EyeIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText type="defaultSemiBold" style={styles.itemText}>
            سمة القراءة:
          </ThemedText>
        </ThemedView>
        <Pressable style={styles.fullWidth} accessibilityRole="radiogroup">
          <SegmentedControl
            options={READING_THEME_LABELS}
            initialSelectedIndex={READING_THEME_KEYS.indexOf(readingThemeValue)}
            activeColor={primaryColor}
            textColor={primaryColor}
            onSelectionChange={(index: number) => {
              setReadingThemeValue(READING_THEME_KEYS[index]);
            }}
          />
        </Pressable>
      </ThemedView>

      <ThemedView
        style={[
          styles.settingsSection,
          styles.columnSection,
          { backgroundColor: cardColor },
        ]}
      >
        <ThemedView
          style={[
            styles.fullWidthContainer,
            styles.iconTextContainer,
            { backgroundColor: cardColor },
          ]}
        >
          <ColumnsIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText type="defaultSemiBold" style={styles.itemText}>
            وضع القراءة:
          </ThemedText>
        </ThemedView>
        <Pressable style={styles.fullWidth} accessibilityRole="radiogroup">
          <SegmentedControl
            options={readingModeOptions}
            initialSelectedIndex={getReadingModeIndex(readingModeValue)}
            activeColor={primaryColor}
            textColor={primaryColor}
            onSelectionChange={handleReadingModeSelection}
          />
        </Pressable>
      </ThemedView>

      <ThemedView
        style={[
          styles.settingsSection,
          styles.columnSection,
          { backgroundColor: cardColor },
        ]}
      >
        <ThemedView
          style={[
            styles.fullWidthContainer,
            styles.iconTextContainer,
            { backgroundColor: cardColor },
          ]}
        >
          <BookOpenIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText type="defaultSemiBold" style={styles.itemText}>
            إختيار الرواية :
          </ThemedText>
        </ThemedView>
        <Pressable style={styles.fullWidth} accessibilityRole="radiogroup">
          <SegmentedControl
            options={riwayaOptions}
            initialSelectedIndex={RiwayaByIndice(mushafRiwayaValue)}
            activeColor={primaryColor}
            textColor={primaryColor}
            onSelectionChange={(index: number) => {
              const selectedRiwaya = RiwayaByValue(index);
              setMushafRiwayaValue(selectedRiwaya);
            }}
          />
        </Pressable>
      </ThemedView>
      <Pressable
        style={[
          styles.settingsSection,
          { borderColor: textColor, backgroundColor: cardColor },
        ]}
        onPress={togglePassengerMotionCuesSwitch}
        accessibilityRole="button"
        accessibilityLabel="تفعيل نقاط ثبات القراءة للراكب"
        accessibilityHint="هذه الميزة مخصصة للراكب فقط وليست للاستخدام أثناء القيادة"
        accessibilityState={{ checked: passengerMotionCuesEnabledValue }}
      >
        <ThemedView
          style={[styles.iconTextContainer, { alignItems: 'flex-start' }]}
        >
          <CompassIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedView style={{ backgroundColor: 'transparent' }}>
            <ThemedText
              type="defaultSemiBold"
              style={[styles.itemText, { backgroundColor: cardColor }]}
            >
              نقاط ثبات القراءة:
            </ThemedText>
            <ThemedText style={{ fontSize: 13, opacity: 0.7 }}>
              للراكب فقط — لا تستخدم أثناء القيادة
            </ThemedText>
          </ThemedView>
        </ThemedView>
        <NativeSwitch
          value={passengerMotionCuesEnabledValue}
          onValueChange={togglePassengerMotionCuesSwitch}
          seedColor={primaryColor}
          accessibilityLabel="تبديل نقاط ثبات القراءة للراكب"
        />
      </Pressable>

      {!isWeb && (
        <ThemedView
          style={[
            styles.settingsSection,
            styles.columnSection,
            { backgroundColor: cardColor },
          ]}
        >
          <ThemedButton
            role="button"
            variant="outlined-primary"
            onPress={async () => {
              const url = StoreReview.storeUrl();
              if (url) {
                await Linking.openURL(url);
              }
            }}
          >
            ⭐ تقييم التطبيق على المتجر
          </ThemedButton>
        </ThemedView>
      )}

      <ThemedView
        style={[
          styles.settingsSection,
          styles.columnSection,
          { backgroundColor: cardColor },
        ]}
      >
        <ThemedButton
          role="button"
          variant="danger"
          onPress={() => {
            setConfirmModalVisible(true);
          }}
        >
          إعادة ضبط التطبيق
        </ThemedButton>
      </ThemedView>

      {/* Confirmation Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={confirmModalVisible}
        onRequestClose={() => {
          setConfirmModalVisible(false);
        }}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setConfirmModalVisible(false);
          }}
          accessibilityLabel="إغلاق نافذة التأكيد"
          accessibilityRole="button"
        >
          <ThemedView
            style={[styles.modalContent, { backgroundColor: cardColor }]}
            onStartShouldSetResponder={() => true}
          >
            <ThemedView style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>تأكيد</ThemedText>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => {
                  setConfirmModalVisible(false);
                }}
                accessibilityRole="button"
                accessibilityLabel="إغلاق نافذة التأكيد"
              >
                <XIcon size={24} color={iconColor} />
              </TouchableOpacity>
            </ThemedView>

            <ThemedText style={styles.modalMessage}>
              هل أنت متأكد من رغبتك في إعادة ضبط التطبيق؟
            </ThemedText>

            <ThemedView style={styles.modalActions}>
              <ThemedButton
                inline
                variant="outlined-primary"
                onPress={() => {
                  setConfirmModalVisible(false);
                }}
                style={styles.modalButton}
              >
                إلغاء
              </ThemedButton>
              <ThemedButton
                inline
                variant="danger"
                onPress={() => {
                  setConfirmModalVisible(false);
                  clearStorageAndReload();
                }}
                style={styles.modalButton}
              >
                تأكيد
              </ThemedButton>
            </ThemedView>
          </ThemedView>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 15,
    margin: 2,
    alignItems: 'center',
    justifyContent: 'flex-start',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 640,
  },
  settingsSection: {
    width: '100%',
    marginBottom: 15,
    padding: 12,
    borderRadius: 8,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  columnSection: {
    flexDirection: 'column',
  },
  rowContainer: {
    alignItems: 'center',
    gap: 1,
    flexDirection: 'row',
    width: '100%',
  },
  fullWidthContainer: {
    alignItems: 'center',
    width: '100%',
    flex: 1,
    justifyContent: 'flex-start',
  },
  fullWidth: {
    width: '100%',
  },
  itemText: {
    fontSize: 20,
    fontFamily: 'Tajawal_700Bold',
    paddingVertical: 8,
    paddingHorizontal: 5,
    // textAlignVertical: 'center',
    alignItems: 'baseline',
  },
  sliderContainer: {
    width: '100%',
    position: 'relative',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    paddingVertical: 20,
  },
  modalContent: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 12,
    padding: 16,
    elevation: 5,
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    minHeight: 40,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Tajawal_700Bold',
    textAlignVertical: 'center',
  },
  closeButton: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    fontFamily: 'Tajawal_400Regular',
  },
  modalActions: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
    backgroundColor: 'transparent',
    width: '100%',
  },
  modalButton: {
    flex: 1,
    minHeight: 46,
  },
  iconTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
    margin: 2,
    marginBottom: 5,
  },
  iconStyle: {
    paddingVertical: 8,
  },
});
