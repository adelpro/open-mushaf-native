import { useState } from 'react';
import {
  Linking,
  Modal,
  ScrollView as ModalScrollView,
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import * as StoreReview from 'expo-store-review';
import { useAtom, useAtomValue, useSetAtom } from 'jotai/react';
import { ScrollView } from 'react-native-gesture-handler';

import {
  AwesomeSlider,
  RiwayaSelector,
  SegmentedControl,
  SegmentedControlWithDisabled,
  Seo,
  ThemedButton,
  ThemedText,
  ThemedView,
} from '@/components';
import {
  ArrowsOutSimpleIcon,
  BellIcon,
  BookOpenIcon,
  BroadcastIcon,
  CaretLeftIcon,
  CheckIcon,
  ColumnsIcon,
  CompassIcon,
  EyeIcon,
  HashIcon,
  PaintBrushIcon,
  PaletteIcon,
  SlidersHorizontalIcon,
  SparkleIcon,
  SpeakerHighIcon,
  SunIcon,
  TextAaIcon,
  XIcon,
} from '@/components/icons';
import { NativeBottomSheet, NativeSwitch } from '@/components/ui';
import {
  type AppearanceColorScheme,
  DEFAULT_FONT_VARIANT_ID,
  DEFAULT_PAPER,
  getMushafEdition,
  getMushafFontLabel,
  getMushafFontOptions,
  getNumberingSystemLabel,
  getOrnamentStyleLabel,
  getSurahNameFontLabel,
  hasMushafFontChoice,
  NUMBERING_SYSTEM_OPTIONS,
  ORNAMENT_STYLE_OPTIONS,
  PAPER_LABELS,
  PAPER_TOKENS,
  type PaperId,
  PAPERS,
  SURAH_NAME_FONT_OPTIONS,
} from '@/constants';
import { useNotification } from '@/Context/NotificationProvider';
import {
  useAppColorScheme,
  useColors,
  useResponsiveLayout,
  useUpdateWidgets,
} from '@/hooks';
import {
  appColorScheme,
  appearanceHighContrast,
  appearancePaper,
  autoRestartKhatm,
  bookViewMode,
  dailyTrackerCompleted,
  flipSound,
  hizbNotification,
  hizbNotificationLastMultiple,
  liveReadingEnabled,
  mushafAhkamEnabled,
  mushafContrast,
  mushafFontVariantByLayout,
  mushafNumberingSystem,
  mushafOrnamentStyle,
  mushafRiwaya,
  mushafSurahNameFont,
  mushafTextScale,
  pageFitMode,
  panGestureSensitivity,
  passengerMotionCuesEnabled,
  readingMode,
  showTrackerNotification,
} from '@/jotai/atoms';
import { isWeb } from '@/utils';
import {
  BOOK_VIEW_LABELS,
  getBookViewModeByIndex,
  getBookViewModeIndex,
} from '@/utils/bookView';
import { getHizbNotificationInterval } from '@/utils/hizbProgress';
import { requestNotificationPermissions } from '@/utils/notifications';
import {
  getPageFitModeByIndex,
  getPageFitModeIndex,
  PAGE_FIT_DESCRIPTIONS,
  PAGE_FIT_LABELS,
} from '@/utils/pageFitMode';
import {
  getReadingModeByIndex,
  getReadingModeIndex,
} from '@/utils/readingMode';
import { clearStorageAndReload } from '@/utils/storage/clearStorage';

export default function SettingsScreen() {
  const [isFlipSoundEnabled, setIsFlipSoundEnabled] = useAtom(flipSound);
  const [showTrackerNotificationValue, setShowTrackerNotificationValue] =
    useAtom(showTrackerNotification);
  const [liveReadingEnabledValue, setLiveReadingEnabledValue] =
    useAtom(liveReadingEnabled);
  const notificationOptions = ['تعطيل', 'حزب', 'جزء'];
  const [HizbNotificationValue, setHizbNotificationValue] =
    useAtom(hizbNotification);
  const dailyTrackerCompletedValue = useAtomValue(dailyTrackerCompleted);
  const setLastHizbNotified = useSetAtom(hizbNotificationLastMultiple);
  const { textColor, primaryColor, onPrimaryColor, cardColor, iconColor } =
    useColors();
  const { contentMaxWidth } = useResponsiveLayout();
  const { notify } = useNotification();
  const { updateWidgets } = useUpdateWidgets();
  const [mushafContrastValue, setMushafContrastValue] = useAtom(mushafContrast);
  const [panGestureSensitivityValue, setPanGestureSensitivityValue] = useAtom(
    panGestureSensitivity,
  );
  const [passengerMotionCuesEnabledValue, setPassengerMotionCuesEnabledValue] =
    useAtom(passengerMotionCuesEnabled);
  const [autoRestartKhatmValue, setAutoRestartKhatmValue] =
    useAtom(autoRestartKhatm);
  const [mushafRiwayaValue, setMushafRiwayaValue] = useAtom(mushafRiwaya);
  const [numberingSystemValue, setNumberingSystemValue] = useAtom(
    mushafNumberingSystem,
  );
  const [ornamentStyleValue, setOrnamentStyleValue] =
    useAtom(mushafOrnamentStyle);
  const [surahNameFontValue, setSurahNameFontValue] =
    useAtom(mushafSurahNameFont);
  const [mushafFontVariantValue, setMushafFontVariantValue] = useAtom(
    mushafFontVariantByLayout,
  );
  const [mushafTextScaleValue, setMushafTextScaleValue] =
    useAtom(mushafTextScale);
  const [ahkamEnabledValue, setAhkamEnabledValue] = useAtom(mushafAhkamEnabled);
  const [paperValue, setPaperValue] = useAtom(appearancePaper);
  const [highContrastValue, setHighContrastValue] = useAtom(
    appearanceHighContrast,
  );
  const [colorSchemeValue, setColorSchemeValue] = useAtom(appColorScheme);
  const colorScheme = useAppColorScheme();
  const resolvedScheme = colorScheme === 'dark' ? 'dark' : 'light';
  const paperLabel =
    PAPER_LABELS[paperValue] ?? PAPER_LABELS[DEFAULT_PAPER] ?? 'ورقي';
  const [paperSheetOpen, setPaperSheetOpen] = useState(false);
  const colorSchemeLabels = ['النظام', 'فاتح', 'غامق'];
  const colorSchemeKeys: AppearanceColorScheme[] = ['system', 'light', 'dark'];
  const [readingModeValue, setReadingModeValue] = useAtom(readingMode);
  const [bookViewModeValue, setBookViewModeValue] = useAtom(bookViewMode);
  const [pageFitModeValue, setPageFitModeValue] = useAtom(pageFitMode);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [riwayaSheetOpen, setRiwayaSheetOpen] = useState(false);
  const [activePicker, setActivePicker] = useState<
    'numbering' | 'ornament' | 'surahName' | 'fontVariant' | null
  >(null);
  const readingModeOptions = ['أفقي', 'عمودي'];
  const activeEdition = getMushafEdition(mushafRiwayaValue);
  const activeFontVariantId =
    mushafFontVariantValue[activeEdition.layout] ?? DEFAULT_FONT_VARIANT_ID;
  const activeFontLabel = getMushafFontLabel(
    activeEdition.layout,
    activeFontVariantId,
  );
  const fontChoiceAvailable = hasMushafFontChoice(activeEdition.layout);
  const fontOptions = getMushafFontOptions(activeEdition.layout);
  const pickerTitle =
    activePicker === 'numbering'
      ? 'اختر شكل أرقام الآيات'
      : activePicker === 'ornament'
        ? 'اختر زخرفة عناوين السور'
        : activePicker === 'fontVariant'
          ? 'اختر خط المصحف'
          : 'اختر خط أسماء السور';
  const pickerOptions =
    activePicker === 'numbering'
      ? NUMBERING_SYSTEM_OPTIONS
      : activePicker === 'ornament'
        ? ORNAMENT_STYLE_OPTIONS
        : activePicker === 'fontVariant'
          ? fontOptions
          : SURAH_NAME_FONT_OPTIONS;
  const handleReadingModeSelection = (index: number) => {
    setReadingModeValue(getReadingModeByIndex(index));
  };

  const toggleFlipSoundSwitch = () => {
    setIsFlipSoundEnabled((previousState) => !previousState);
  };

  const toggleTrackerSwitch = () => {
    setShowTrackerNotificationValue((previousState) => !previousState);
  };

  const handleLiveReadingChange = async (next: boolean) => {
    if (next && Platform.OS === 'android') {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        setLiveReadingEnabledValue(false);
        notify(
          'يلزم السماح بالإشعارات لتشغيل إشعار تقدّم القراءة',
          'live-reading-permission',
          'error',
        );
        return;
      }
    }

    setLiveReadingEnabledValue(next);

    if (next) {
      const synced = await updateWidgets();
      if (!synced) {
        setLiveReadingEnabledValue(false);
        notify(
          'تعذّر تشغيل إشعار تقدّم القراءة. تحقّق من إعدادات الإشعارات.',
          'live-reading-failed',
          'error',
        );
      }
    }
  };

  const toggleLiveReadingSwitch = () => {
    void handleLiveReadingChange(!liveReadingEnabledValue);
  };

  const togglePassengerMotionCuesSwitch = () => {
    setPassengerMotionCuesEnabledValue((previousState) => !previousState);
  };

  const toggleAutoRestartKhatmSwitch = () => {
    setAutoRestartKhatmValue((previousState) => !previousState);
  };

  const handleHizbNotificationValueChange = (value: number) => {
    const nextSetting = value === 1 || value === 2 ? value : 0;
    setHizbNotificationValue(nextSetting);

    const today = new Date().toDateString();
    const interval = getHizbNotificationInterval(nextSetting);
    const todayProgress =
      dailyTrackerCompletedValue.date === today
        ? dailyTrackerCompletedValue.value
        : 0;
    setLastHizbNotified({
      multiple: interval ? Math.floor((todayProgress + 1e-9) / interval) : 0,
      date: today,
    });
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { maxWidth: contentMaxWidth }]}
    >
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
          <AwesomeSlider
            value={mushafContrastValue}
            minimumValue={0.3}
            maximumValue={1.0}
            step={0.05}
            formatBubble={(v) => `${Math.round(v * 100)}%`}
            onValueChange={setMushafContrastValue}
            primaryColor={primaryColor}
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
          <AwesomeSlider
            value={panGestureSensitivityValue}
            minimumValue={0.5}
            maximumValue={2.0}
            step={0.1}
            formatBubble={(v) => `${v.toFixed(1)}x`}
            onValueChange={setPanGestureSensitivityValue}
            primaryColor={primaryColor}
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
            activeTextColor={onPrimaryColor}
            textColor={primaryColor}
            disabledTextColor={primaryColor}
            onSelectionChange={(index: number) =>
              handleHizbNotificationValueChange(index)
            }
          />
        </Pressable>
      </ThemedView>

      {!isWeb && (
        <Pressable
          style={[
            styles.settingsSection,
            { borderColor: textColor, backgroundColor: cardColor },
          ]}
          onPress={toggleLiveReadingSwitch}
          accessibilityRole="switch"
          accessibilityLabel="إشعار تقدّم القراءة"
          accessibilityHint="يعرض السورة والصفحة وتقدّم الورد في إشعار مستمر وعلى شاشة القفل"
          accessibilityState={{ checked: liveReadingEnabledValue }}
        >
          <ThemedView
            style={[styles.iconTextContainer, { alignItems: 'flex-start' }]}
          >
            <BroadcastIcon
              size={24}
              color={iconColor}
              style={styles.iconStyle}
            />
            <ThemedView
              style={{
                backgroundColor: 'transparent',
                flexShrink: 1,
                minWidth: 0,
              }}
            >
              <ThemedText
                type="defaultSemiBold"
                style={[styles.itemText, { backgroundColor: cardColor }]}
              >
                إشعار تقدّم القراءة:
              </ThemedText>
              <ThemedText style={{ fontSize: 13, flexShrink: 1 }}>
                يعرض السورة والصفحة وتقدّم الورد في شريط مستمر على شاشة القفل
                وشريط الإشعارات
              </ThemedText>
            </ThemedView>
          </ThemedView>
          <NativeSwitch
            value={liveReadingEnabledValue}
            onValueChange={(next) => {
              void handleLiveReadingChange(next);
            }}
            seedColor={primaryColor}
            accessibilityLabel="تبديل إشعار تقدّم القراءة"
          />
        </Pressable>
      )}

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
            الوضع:
          </ThemedText>
        </ThemedView>
        <Pressable style={styles.fullWidth} accessibilityRole="radiogroup">
          <SegmentedControl
            options={colorSchemeLabels}
            initialSelectedIndex={Math.max(
              0,
              colorSchemeKeys.indexOf(colorSchemeValue),
            )}
            activeColor={primaryColor}
            activeTextColor={onPrimaryColor}
            textColor={primaryColor}
            onSelectionChange={(index: number) => {
              const next = colorSchemeKeys[index];
              if (next) setColorSchemeValue(next);
            }}
          />
        </Pressable>
      </ThemedView>

      <Pressable
        style={({ pressed }) => [
          styles.settingsSection,
          {
            backgroundColor: cardColor,
            opacity: highContrastValue ? 0.45 : pressed ? 0.78 : 1,
          },
        ]}
        disabled={highContrastValue}
        onPress={() => setPaperSheetOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`الورق: ${paperLabel}`}
        accessibilityHint="اضغط لاختيار لون ورق التطبيق"
      >
        <ThemedView style={styles.iconTextContainer}>
          <PaletteIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText type="defaultSemiBold" style={styles.itemText}>
            الورق:
          </ThemedText>
        </ThemedView>
        <View style={styles.riwayaValueWrap}>
          <ThemedText
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.riwayaValueText, { color: iconColor }]}
          >
            {highContrastValue
              ? resolvedScheme === 'dark'
                ? 'أسود / أبيض'
                : 'أبيض / أسود'
              : paperLabel}
          </ThemedText>
          <CaretLeftIcon size={18} color={iconColor} />
        </View>
      </Pressable>

      <Pressable
        style={[
          styles.settingsSection,
          { borderColor: textColor, backgroundColor: cardColor },
        ]}
        onPress={() => setHighContrastValue((prev) => !prev)}
        accessibilityRole="button"
        accessibilityLabel="تفعيل التباين العالي"
        accessibilityState={{ checked: highContrastValue }}
      >
        <ThemedView
          style={[styles.iconTextContainer, { alignItems: 'flex-start' }]}
        >
          <EyeIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedView
            style={{
              backgroundColor: 'transparent',
              flexShrink: 1,
              minWidth: 0,
            }}
          >
            <ThemedText
              type="defaultSemiBold"
              style={[styles.itemText, { backgroundColor: cardColor }]}
            >
              تباين عالي:
            </ThemedText>
            <ThemedText style={{ fontSize: 13, flexShrink: 1 }}>
              خلفية بيضاء/سوداء ونص أكبر — لضعف البصر (WCAG)
            </ThemedText>
          </ThemedView>
        </ThemedView>
        <NativeSwitch
          value={highContrastValue}
          onValueChange={setHighContrastValue}
          seedColor={primaryColor}
          accessibilityLabel="تبديل التباين العالي"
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
            activeTextColor={onPrimaryColor}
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
            { backgroundColor: cardColor, alignItems: 'flex-start' },
          ]}
        >
          <BookOpenIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedView style={{ backgroundColor: 'transparent', flexShrink: 1 }}>
            <ThemedText type="defaultSemiBold" style={styles.itemText}>
              وضع عرض الكتاب:
            </ThemedText>
            <ThemedText style={{ fontSize: 13, opacity: 0.7 }}>
              للأجهزة اللوحية والشاشات العريضة بالوضع الأفقي
            </ThemedText>
          </ThemedView>
        </ThemedView>
        <Pressable style={styles.fullWidth} accessibilityRole="radiogroup">
          <SegmentedControl
            options={[...BOOK_VIEW_LABELS]}
            initialSelectedIndex={getBookViewModeIndex(bookViewModeValue)}
            activeColor={primaryColor}
            activeTextColor={onPrimaryColor}
            textColor={primaryColor}
            compact
            onSelectionChange={(index: number) => {
              setBookViewModeValue(getBookViewModeByIndex(index));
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
            { backgroundColor: cardColor, alignItems: 'flex-start' },
          ]}
        >
          <ArrowsOutSimpleIcon
            size={24}
            color={iconColor}
            style={styles.iconStyle}
          />
          <ThemedView style={{ backgroundColor: 'transparent', flexShrink: 1 }}>
            <ThemedText type="defaultSemiBold" style={styles.itemText}>
              ملاءمة الصفحة في الوضع الأفقي (Landscape):
            </ThemedText>
            <ThemedText style={{ fontSize: 13, opacity: 0.7 }}>
              للشاشات العريضة فقط
            </ThemedText>
          </ThemedView>
        </ThemedView>
        <Pressable
          style={styles.fullWidth}
          accessibilityRole="radiogroup"
          accessibilityLabel="ملاءمة الصفحة في الوضع الأفقي (Landscape)"
          accessibilityHint="اختر طريقة احتواء صفحة المصحف داخل الشاشة العريضة"
        >
          <SegmentedControl
            options={[...PAGE_FIT_LABELS]}
            initialSelectedIndex={getPageFitModeIndex(pageFitModeValue)}
            activeColor={primaryColor}
            activeTextColor={onPrimaryColor}
            textColor={primaryColor}
            compact
            onSelectionChange={(index: number) => {
              setPageFitModeValue(getPageFitModeByIndex(index));
            }}
          />
        </Pressable>
        <ThemedText style={styles.pageFitDescription}>
          {PAGE_FIT_DESCRIPTIONS[pageFitModeValue]}
        </ThemedText>
      </ThemedView>

      <Pressable
        style={({ pressed }) => [
          styles.settingsSection,
          { backgroundColor: cardColor, opacity: pressed ? 0.78 : 1 },
        ]}
        onPress={() => setRiwayaSheetOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`الرواية: ${activeEdition.fullLabel}`}
        accessibilityHint="اضغط لاختيار رواية المصحف"
      >
        <ThemedView style={styles.iconTextContainer}>
          <BookOpenIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText type="defaultSemiBold" style={styles.itemText}>
            الرواية:
          </ThemedText>
        </ThemedView>
        <View style={styles.riwayaValueWrap}>
          <ThemedText
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.riwayaValueText, { color: iconColor }]}
          >
            {activeEdition.fullLabel}
          </ThemedText>
          <CaretLeftIcon size={18} color={iconColor} />
        </View>
      </Pressable>

      {fontChoiceAvailable && (
        <Pressable
          style={({ pressed }) => [
            styles.settingsSection,
            { backgroundColor: cardColor, opacity: pressed ? 0.78 : 1 },
          ]}
          onPress={() => setActivePicker('fontVariant')}
          accessibilityRole="button"
          accessibilityLabel={`الخط: ${activeFontLabel}`}
          accessibilityHint="اضغط لاختيار خط المصحف"
        >
          <ThemedView style={styles.iconTextContainer}>
            <TextAaIcon size={24} color={iconColor} style={styles.iconStyle} />
            <ThemedText type="defaultSemiBold" style={styles.itemText}>
              الخط:
            </ThemedText>
          </ThemedView>
          <View style={styles.riwayaValueWrap}>
            <ThemedText
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[styles.riwayaValueText, { color: iconColor }]}
            >
              {activeFontLabel}
            </ThemedText>
            <CaretLeftIcon size={18} color={iconColor} />
          </View>
        </Pressable>
      )}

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
          <TextAaIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText type="defaultSemiBold" style={styles.itemText}>
            {` حجم نص المصحف: (${Number(mushafTextScaleValue).toFixed(2)}x)`}
          </ThemedText>
        </ThemedView>
        <ThemedView
          style={[styles.sliderContainer, { backgroundColor: cardColor }]}
        >
          <AwesomeSlider
            value={mushafTextScaleValue}
            minimumValue={0.85}
            maximumValue={1.1}
            step={0.05}
            formatBubble={(v) => `${v.toFixed(2)}x`}
            onValueChange={(v) =>
              setMushafTextScaleValue(Math.round(v * 100) / 100)
            }
            primaryColor={primaryColor}
          />
        </ThemedView>
      </ThemedView>

      <Pressable
        style={({ pressed }) => [
          styles.settingsSection,
          { backgroundColor: cardColor, opacity: pressed ? 0.78 : 1 },
        ]}
        onPress={() => setActivePicker('numbering')}
        accessibilityRole="button"
        accessibilityLabel={`أرقام الآيات: ${getNumberingSystemLabel(numberingSystemValue)}`}
        accessibilityHint="اضغط لاختيار شكل أرقام الآيات"
      >
        <ThemedView style={styles.iconTextContainer}>
          <HashIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText type="defaultSemiBold" style={styles.itemText}>
            أرقام الآيات:
          </ThemedText>
        </ThemedView>
        <View style={styles.riwayaValueWrap}>
          <ThemedText
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.riwayaValueText, { color: iconColor }]}
          >
            {getNumberingSystemLabel(numberingSystemValue)}
          </ThemedText>
          <CaretLeftIcon size={18} color={iconColor} />
        </View>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.settingsSection,
          { backgroundColor: cardColor, opacity: pressed ? 0.78 : 1 },
        ]}
        onPress={() => setActivePicker('ornament')}
        accessibilityRole="button"
        accessibilityLabel={`زخرفة السور: ${getOrnamentStyleLabel(ornamentStyleValue)}`}
        accessibilityHint="اضغط لاختيار زخرفة عناوين السور"
      >
        <ThemedView style={styles.iconTextContainer}>
          <SparkleIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText type="defaultSemiBold" style={styles.itemText}>
            زخرفة السور:
          </ThemedText>
        </ThemedView>
        <View style={styles.riwayaValueWrap}>
          <ThemedText
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.riwayaValueText, { color: iconColor }]}
          >
            {getOrnamentStyleLabel(ornamentStyleValue)}
          </ThemedText>
          <CaretLeftIcon size={18} color={iconColor} />
        </View>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.settingsSection,
          { backgroundColor: cardColor, opacity: pressed ? 0.78 : 1 },
        ]}
        onPress={() => setActivePicker('surahName')}
        accessibilityRole="button"
        accessibilityLabel={`خط أسماء السور: ${getSurahNameFontLabel(surahNameFontValue)}`}
        accessibilityHint="اضغط لاختيار خط أسماء السور"
      >
        <ThemedView style={styles.iconTextContainer}>
          <TextAaIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedText type="defaultSemiBold" style={styles.itemText}>
            خط أسماء السور:
          </ThemedText>
        </ThemedView>
        <View style={styles.riwayaValueWrap}>
          <ThemedText
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.riwayaValueText, { color: iconColor }]}
          >
            {getSurahNameFontLabel(surahNameFontValue)}
          </ThemedText>
          <CaretLeftIcon size={18} color={iconColor} />
        </View>
      </Pressable>

      <Pressable
        style={[
          styles.settingsSection,
          { borderColor: textColor, backgroundColor: cardColor },
        ]}
        onPress={() => setAhkamEnabledValue((prev) => !prev)}
        accessibilityRole="button"
        accessibilityLabel="تفعيل ألوان أحكام التجويد"
        accessibilityState={{ checked: ahkamEnabledValue }}
      >
        <ThemedView
          style={[styles.iconTextContainer, { alignItems: 'flex-start' }]}
        >
          <PaintBrushIcon
            size={24}
            color={iconColor}
            style={styles.iconStyle}
          />
          <ThemedView style={{ backgroundColor: 'transparent' }}>
            <ThemedText
              type="defaultSemiBold"
              style={[styles.itemText, { backgroundColor: cardColor }]}
            >
              ألوان أحكام التجويد:
            </ThemedText>
            <ThemedText style={{ fontSize: 13, opacity: 0.7 }}>
              تلوين أحكام التجويد في نسخ الأحكام
            </ThemedText>
          </ThemedView>
        </ThemedView>
        <NativeSwitch
          value={ahkamEnabledValue}
          onValueChange={setAhkamEnabledValue}
          seedColor={primaryColor}
          accessibilityLabel="تبديل ألوان أحكام التجويد"
        />
      </Pressable>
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

      <Pressable
        style={[
          styles.settingsSection,
          { borderColor: textColor, backgroundColor: cardColor },
        ]}
        onPress={toggleAutoRestartKhatmSwitch}
        accessibilityRole="button"
        accessibilityLabel="البدء تلقائياً من الفاتحة بعد إتمام المصحف"
        accessibilityState={{ checked: autoRestartKhatmValue }}
      >
        <ThemedView
          style={[styles.iconTextContainer, { alignItems: 'flex-start' }]}
        >
          <BookOpenIcon size={24} color={iconColor} style={styles.iconStyle} />
          <ThemedView style={{ backgroundColor: 'transparent', flexShrink: 1 }}>
            <ThemedText
              type="defaultSemiBold"
              style={[styles.itemText, { backgroundColor: cardColor }]}
            >
              إتمام المصحف:
            </ThemedText>
            <ThemedText style={{ fontSize: 13, opacity: 0.7 }}>
              البدء تلقائياً من الفاتحة بعد إتمام المصحف
            </ThemedText>
          </ThemedView>
        </ThemedView>
        <NativeSwitch
          value={autoRestartKhatmValue}
          onValueChange={toggleAutoRestartKhatmSwitch}
          seedColor={primaryColor}
          accessibilityLabel="تبديل البدء تلقائياً من الفاتحة بعد إتمام المصحف"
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
      <NativeBottomSheet
        isPresented={riwayaSheetOpen}
        onDismiss={() => setRiwayaSheetOpen(false)}
        containerColor={cardColor}
        snapPoints={['half']}
      >
        <View style={styles.riwayaSheetContent}>
          <ThemedText type="defaultSemiBold" style={styles.riwayaSheetTitle}>
            اختر الرواية
          </ThemedText>
          <ModalScrollView
            showsVerticalScrollIndicator
            contentContainerStyle={styles.sheetScrollContent}
          >
            <RiwayaSelector
              variant="list"
              value={mushafRiwayaValue}
              onChange={(id) => {
                setMushafRiwayaValue(id);
                setRiwayaSheetOpen(false);
              }}
            />
          </ModalScrollView>
        </View>
      </NativeBottomSheet>

      <NativeBottomSheet
        isPresented={paperSheetOpen}
        onDismiss={() => setPaperSheetOpen(false)}
        containerColor={cardColor}
        snapPoints={['half']}
      >
        <View style={styles.riwayaSheetContent}>
          <ThemedText type="defaultSemiBold" style={styles.riwayaSheetTitle}>
            اختر الورق
          </ThemedText>
          {PAPERS.map((paper) => {
            const selected = paperValue === paper.id;
            const tokens = PAPER_TOKENS[paper.id][resolvedScheme];
            return (
              <Pressable
                key={paper.id}
                onPress={() => {
                  setPaperValue(paper.id as PaperId);
                  setPaperSheetOpen(false);
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.pickerOptionRow,
                  {
                    borderColor: selected ? primaryColor : textColor + '22',
                    backgroundColor: selected
                      ? primaryColor + '14'
                      : 'transparent',
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: tokens.background,
                      borderColor: tokens.line,
                    },
                  ]}
                >
                  <View
                    style={[styles.swatchDot, { backgroundColor: tokens.ink }]}
                  />
                </View>
                <View style={styles.pickerOptionTextWrap}>
                  <ThemedText
                    type="defaultSemiBold"
                    style={[
                      styles.pickerOptionLabel,
                      selected && { color: primaryColor },
                    ]}
                  >
                    {paper.label}
                  </ThemedText>
                  <ThemedText style={styles.pickerOptionDesc}>
                    {paper.description}
                  </ThemedText>
                </View>
                {selected && (
                  <CheckIcon size={20} weight="bold" color={primaryColor} />
                )}
              </Pressable>
            );
          })}
        </View>
      </NativeBottomSheet>

      <NativeBottomSheet
        isPresented={activePicker !== null}
        onDismiss={() => setActivePicker(null)}
        containerColor={cardColor}
        snapPoints={['half']}
      >
        <View style={styles.riwayaSheetContent}>
          <ThemedText type="defaultSemiBold" style={styles.riwayaSheetTitle}>
            {pickerTitle}
          </ThemedText>
          <ModalScrollView
            showsVerticalScrollIndicator
            contentContainerStyle={styles.sheetScrollContent}
          >
            {pickerOptions.map((option) => {
              const isSelected =
                activePicker === 'numbering'
                  ? numberingSystemValue === option.id
                  : activePicker === 'ornament'
                    ? ornamentStyleValue === option.id
                    : activePicker === 'fontVariant'
                      ? activeFontVariantId === option.id
                      : surahNameFontValue === option.id;

              return (
                <Pressable
                  key={option.id}
                  onPress={() => {
                    if (activePicker === 'numbering') {
                      setNumberingSystemValue(
                        option.id as typeof numberingSystemValue,
                      );
                    } else if (activePicker === 'ornament') {
                      setOrnamentStyleValue(
                        option.id as typeof ornamentStyleValue,
                      );
                    } else if (activePicker === 'fontVariant') {
                      setMushafFontVariantValue((prev) => {
                        const next = { ...prev };
                        if (option.id === DEFAULT_FONT_VARIANT_ID) {
                          delete next[activeEdition.layout];
                        } else {
                          next[activeEdition.layout] = option.id;
                        }
                        return next;
                      });
                    } else {
                      setSurahNameFontValue(
                        option.id as typeof surahNameFontValue,
                      );
                    }
                    setActivePicker(null);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  style={({ pressed }) => [
                    styles.pickerOptionRow,
                    {
                      borderColor: isSelected ? primaryColor : textColor + '22',
                      backgroundColor: isSelected
                        ? primaryColor + '14'
                        : 'transparent',
                      opacity: pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <View style={styles.pickerOptionTextWrap}>
                    <ThemedText
                      type="defaultSemiBold"
                      style={[
                        styles.pickerOptionLabel,
                        isSelected && { color: primaryColor },
                      ]}
                    >
                      {option.label}
                    </ThemedText>
                    <ThemedText style={styles.pickerOptionDesc}>
                      {option.description}
                    </ThemedText>
                  </View>
                  {isSelected && (
                    <CheckIcon size={20} weight="bold" color={primaryColor} />
                  )}
                </Pressable>
              );
            })}
          </ModalScrollView>
        </View>
      </NativeBottomSheet>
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
    gap: 12,
  },
  columnSection: {
    flexDirection: 'column',
  },
  pageFitDescription: {
    fontSize: 13,
    lineHeight: 20,
    opacity: 0.7,
    marginTop: 8,
    alignSelf: 'stretch',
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
    flexShrink: 0,
    justifyContent: 'flex-start',
  },
  fullWidth: {
    width: '100%',
  },
  itemText: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Tajawal_700Bold',
    paddingVertical: 8,
    paddingHorizontal: 5,
    // textAlignVertical: 'center',
    alignItems: 'baseline',
    flexShrink: 1,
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
    flexShrink: 1,
    minWidth: 0,
  },
  iconStyle: {
    paddingVertical: 8,
  },
  riwayaValueWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    flexShrink: 1,
    minWidth: 0,
    maxWidth: '55%',
  },
  riwayaValueText: {
    fontSize: 14,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
    flexShrink: 1,
    textAlign: 'right',
  },
  riwayaSheetContent: {
    flexShrink: 1,
    paddingVertical: 4,
    gap: 8,
  },
  sheetScrollContent: {
    gap: 8,
    paddingBottom: 8,
  },
  riwayaSheetTitle: {
    fontSize: 17,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  pickerOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    gap: 12,
  },
  pickerOptionTextWrap: {
    flex: 1,
    gap: 2,
  },
  pickerOptionLabel: {
    fontSize: 15,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
  },
  pickerOptionDesc: {
    fontSize: 12,
    opacity: 0.65,
    textAlign: 'left',
  },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
