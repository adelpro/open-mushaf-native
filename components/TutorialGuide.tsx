import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useColorScheme,
  View,
} from 'react-native';

import { useRouter } from 'expo-router';
import { useAtom, useAtomValue, useSetAtom } from 'jotai/react';
import { OpenQuranViewRN } from 'open-quran-view/view/rn';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowsDownUpIcon,
  ArrowsLeftRightIcon,
  BookBookmarkIcon,
  BookOpenIcon,
  CheckCircleIcon,
  DownloadSimpleIcon,
  HeadphonesIcon,
  MagnifyingGlassIcon,
  PaletteIcon,
  SparkleIcon,
} from 'phosphor-react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { getMushafEdition, MUSHAF_EDITIONS } from '@/constants';
import { READING_THEMES } from '@/constants/readingThemes';
import { useColors } from '@/hooks';
import {
  appTheme,
  currentAppVersion,
  finishedTutorial,
  firstLaunchSeenDownloads,
  mushafAhkamEnabled,
  mushafNumberingSystem,
  mushafOrnamentStyle,
  mushafRiwaya,
  mushafSurahNameFont,
  readingMode,
  readingTheme,
} from '@/jotai/atoms';
import { getAppVersion } from '@/utils';
import { resolveMushafLayout } from '@/utils/mushafLayout';

type OnboardingStep = 0 | 1 | 2 | 3;
type AppearanceChoice = 'emerald' | 'minimal' | 'sepia';

const TOTAL_STEPS = 4;

const APPEARANCE_OPTIONS: readonly {
  id: AppearanceChoice;
  label: string;
  swatchLight: string;
  swatchDark: string;
  accentLight: string;
  accentDark: string;
}[] = [
  {
    id: 'emerald',
    label: 'زمردي',
    swatchLight: '#F9F6EF',
    swatchDark: '#1A1A1A',
    accentLight: '#047857',
    accentDark: '#10b981',
  },
  {
    id: 'minimal',
    label: 'أبيض بسيط',
    swatchLight: '#fafaf9',
    swatchDark: '#1a1a2e',
    accentLight: '#1c1917',
    accentDark: '#a8a29e',
  },
  {
    id: 'sepia',
    label: 'ورقي',
    swatchLight: '#F4E8D1',
    swatchDark: '#2E261C',
    accentLight: '#8B5A2B',
    accentDark: '#D9A76A',
  },
];

const WELCOME_HIGHLIGHTS = [
  {
    id: 'riwayat',
    title: 'روايات متعددة وخطوط أصيلة',
    description: 'حفص وورش بوضوح مصحف المدينة والخطوط التقليدية',
    Icon: BookOpenIcon,
  },
  {
    id: 'audio',
    title: 'تلاوة متزامنة مع الكلمات',
    description: 'استمع للقراء مع تتبّع فوري للآيات والكلمات',
    Icon: HeadphonesIcon,
  },
  {
    id: 'search',
    title: 'بحث سريع و١٢ تفسيرًا',
    description: 'تفسير للآيات والكلمات مع حفظ دون اتصال',
    Icon: MagnifyingGlassIcon,
  },
] as const;

const READING_MODE_OPTIONS = [
  {
    id: 'horizontal',
    label: 'أفقي',
    description: 'تقليب الصفحات يمينًا ويسارًا',
    Icon: ArrowsLeftRightIcon,
  },
  {
    id: 'vertical',
    label: 'عمودي',
    description: 'تمرير متواصل للأعلى والأسفل',
    Icon: ArrowsDownUpIcon,
  },
] as const;

/**
 * Multi-step guided first-run onboarding anchored on live `<OpenQuranViewRN page={1} />`
 * previews so users see typography, riwaya, and reading paper adapt immediately.
 */
export function TutorialGuide() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const {
    backgroundColor,
    cardColor,
    ivoryColor,
    primaryColor,
    textColor,
    iconColor,
    hairlineColor,
    appTheme: activeAppTheme,
  } = useColors();

  const [step, setStep] = useState<OnboardingStep>(0);

  const [mushafRiwayaValue, setMushafRiwayaValue] = useAtom(mushafRiwaya);
  const numberingSystemValue = useAtomValue(mushafNumberingSystem);
  const ornamentStyleValue = useAtomValue(mushafOrnamentStyle);
  const surahNameFontValue = useAtomValue(mushafSurahNameFont);
  const ahkamEnabledValue = useAtomValue(mushafAhkamEnabled);
  const [appThemeValue, setAppThemeValue] = useAtom(appTheme);
  const [readingThemeValue, setReadingThemeValue] = useAtom(readingTheme);
  const [readingModeValue, setReadingModeValue] = useAtom(readingMode);

  const setFinishedTutorial = useSetAtom(finishedTutorial);
  const setFirstLaunchSeen = useSetAtom(firstLaunchSeenDownloads);
  const setCurrentVersionValue = useSetAtom(currentAppVersion);

  const layout = resolveMushafLayout(mushafRiwayaValue);
  const readerTheme = isDark ? 'dark' : 'light';
  const previewBg = isDark
    ? activeAppTheme === 'minimal'
      ? '#1a1a2e'
      : '#1a1a1a'
    : READING_THEMES[readingThemeValue]?.backgroundColor || ivoryColor;

  const activeAppearance: AppearanceChoice =
    readingThemeValue === 'sepia'
      ? 'sepia'
      : appThemeValue === 'minimal'
        ? 'minimal'
        : 'emerald';

  const activeEdition = getMushafEdition(mushafRiwayaValue);
  const activeAppearanceLabel =
    APPEARANCE_OPTIONS.find((item) => item.id === activeAppearance)?.label ??
    'زمردي';
  const activeModeLabel =
    READING_MODE_OPTIONS.find((item) => item.id === readingModeValue)?.label ??
    'أفقي';

  const subtleSurface = isDark
    ? 'rgba(255, 255, 255, 0.04)'
    : 'rgba(0, 0, 0, 0.025)';

  const handleAppearanceSelect = (choice: AppearanceChoice) => {
    if (choice === 'sepia') {
      setReadingThemeValue('sepia');
      return;
    }
    setReadingThemeValue('default');
    setAppThemeValue(choice);
  };

  const completeOnboarding = (goToDownloads: boolean) => {
    setFinishedTutorial(true);
    setFirstLaunchSeen(true);
    setCurrentVersionValue(getAppVersion());

    if (goToDownloads) {
      router.replace('/downloads');
      return;
    }

    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/');
  };

  const handleNext = () => {
    if (step < 3) {
      setStep((prev) => (prev + 1) as OnboardingStep);
      return;
    }
    completeOnboarding(false);
  };

  const handleBack = () => {
    if (step > 0) {
      setStep((prev) => (prev - 1) as OnboardingStep);
    }
  };

  const renderLivePreview = (height: number, radius: number) => (
    <View
      style={[
        styles.previewCard,
        {
          height,
          borderRadius: radius,
          backgroundColor: previewBg,
          borderColor: hairlineColor,
        },
      ]}
    >
      <OpenQuranViewRN
        page={1}
        mushafLayout={layout}
        theme={readerTheme}
        backgroundColor={previewBg}
        numberingSystem={numberingSystemValue}
        ornamentStyle={ornamentStyleValue}
        surahNameFont={surahNameFontValue}
        ahkam={ahkamEnabledValue}
        ratio
        fit="height"
      />
    </View>
  );

  return (
    <ThemedView
      style={[
        styles.root,
        {
          backgroundColor,
          paddingTop: insets.top,
        },
      ]}
    >
      {/* Top progress header */}
      <View style={styles.topBar}>
        <View style={styles.progressGroup}>
          <View
            style={styles.progressSegments}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 1, max: TOTAL_STEPS, now: step + 1 }}
          >
            {([0, 1, 2, 3] as const).map((idx) => {
              const isActive = idx === step;
              const isCompleted = idx < step;
              return (
                <View
                  key={idx}
                  style={[
                    styles.progressSegment,
                    {
                      flex: isActive ? 1.6 : 1,
                      backgroundColor: isActive
                        ? primaryColor
                        : isCompleted
                          ? primaryColor + '55'
                          : hairlineColor,
                    },
                  ]}
                />
              );
            })}
          </View>
          <ThemedText style={[styles.stepCounter, { color: iconColor }]}>
            {step + 1} / {TOTAL_STEPS}
          </ThemedText>
        </View>

        <Pressable
          onPress={() => completeOnboarding(false)}
          accessibilityRole="button"
          accessibilityLabel="تخطي الإعداد"
          style={({ pressed }) => [
            styles.skipBtn,
            { opacity: pressed ? 0.65 : 1 },
          ]}
        >
          <ThemedText style={[styles.skipText, { color: iconColor }]}>
            تخطي
          </ThemedText>
        </Pressable>
      </View>

      {/* Step Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View
          key={step}
          entering={FadeIn.duration(220)}
          exiting={FadeOut.duration(160)}
          style={styles.stepContainer}
        >
          {step === 0 ? (
            <>
              {renderLivePreview(240, 20)}

              <View style={styles.stepHeader}>
                <ThemedText style={[styles.heading, { color: textColor }]}>
                  مرحبًا بك في المصحف المفتوح
                </ThemedText>
                <ThemedText style={[styles.subheading, { color: iconColor }]}>
                  تجربة قراءة هادئة ومتقنة دون إعلانات أو تشتيت
                </ThemedText>
              </View>

              <View
                style={[
                  styles.highlightsCard,
                  {
                    backgroundColor: cardColor,
                    borderColor: hairlineColor,
                  },
                ]}
              >
                {WELCOME_HIGHLIGHTS.map((item, idx) => {
                  const IconComponent = item.Icon;
                  const isLast = idx === WELCOME_HIGHLIGHTS.length - 1;
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.highlightRow,
                        !isLast && {
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: hairlineColor,
                          paddingBottom: 14,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.iconBadge,
                          { backgroundColor: primaryColor + '16' },
                        ]}
                      >
                        <IconComponent size={20} color={primaryColor} />
                      </View>
                      <View style={styles.highlightTextCol}>
                        <ThemedText
                          style={[styles.highlightTitle, { color: textColor }]}
                        >
                          {item.title}
                        </ThemedText>
                        <ThemedText
                          style={[styles.highlightDesc, { color: iconColor }]}
                        >
                          {item.description}
                        </ThemedText>
                      </View>
                    </View>
                  );
                })}
              </View>
            </>
          ) : null}

          {step === 1 ? (
            <>
              {renderLivePreview(210, 18)}

              <View style={styles.stepHeader}>
                <ThemedText style={[styles.heading, { color: textColor }]}>
                  اختر رواية المصحف
                </ThemedText>
                <ThemedText style={[styles.subheading, { color: iconColor }]}>
                  يمكنك تغيير الرواية في أي وقت من الإعدادات
                </ThemedText>
              </View>

              <View style={styles.cardList} accessibilityRole="radiogroup">
                {MUSHAF_EDITIONS.map((edition) => {
                  const selected = (mushafRiwayaValue ?? 'hafs') === edition.id;
                  return (
                    <Pressable
                      key={edition.id}
                      onPress={() => setMushafRiwayaValue(edition.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      style={({ pressed }) => [
                        styles.selectCard,
                        {
                          backgroundColor: selected
                            ? primaryColor + '12'
                            : cardColor,
                          borderColor: selected ? primaryColor : hairlineColor,
                          borderWidth: selected ? 1.5 : 1,
                          opacity: pressed ? 0.78 : 1,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.cardIconBadge,
                          {
                            backgroundColor: selected
                              ? primaryColor + '20'
                              : subtleSurface,
                          },
                        ]}
                      >
                        <BookBookmarkIcon
                          size={20}
                          weight={selected ? 'fill' : 'regular'}
                          color={selected ? primaryColor : iconColor}
                        />
                      </View>

                      <View style={styles.selectCardBody}>
                        <ThemedText
                          style={[
                            styles.selectCardTitle,
                            { color: selected ? primaryColor : textColor },
                          ]}
                        >
                          {edition.title}
                        </ThemedText>
                        <ThemedText
                          style={[
                            styles.selectCardSubtitle,
                            { color: iconColor },
                          ]}
                        >
                          {edition.subtitle}
                        </ThemedText>
                      </View>

                      {selected ? (
                        <CheckCircleIcon
                          size={22}
                          weight="fill"
                          color={primaryColor}
                        />
                      ) : (
                        <View
                          style={[
                            styles.radioEmpty,
                            { borderColor: hairlineColor },
                          ]}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : null}

          {step === 2 ? (
            <>
              {renderLivePreview(170, 18)}

              <View style={styles.sectionBlock}>
                <View style={styles.sectionLabelRow}>
                  <PaletteIcon size={16} color={primaryColor} />
                  <ThemedText
                    style={[styles.sectionLabel, { color: textColor }]}
                  >
                    مظهر القراءة
                  </ThemedText>
                </View>

                <View style={styles.themeRow} accessibilityRole="radiogroup">
                  {APPEARANCE_OPTIONS.map((option) => {
                    const selected = activeAppearance === option.id;
                    const swatch = isDark
                      ? option.swatchDark
                      : option.swatchLight;
                    const miniAccent = isDark
                      ? option.accentDark
                      : option.accentLight;
                    return (
                      <Pressable
                        key={option.id}
                        onPress={() => handleAppearanceSelect(option.id)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        style={({ pressed }) => [
                          styles.themeCard,
                          {
                            backgroundColor: selected
                              ? primaryColor + '12'
                              : cardColor,
                            borderColor: selected
                              ? primaryColor
                              : hairlineColor,
                            borderWidth: selected ? 1.5 : 1,
                            opacity: pressed ? 0.78 : 1,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.miniPaper,
                            {
                              backgroundColor: swatch,
                              borderColor: hairlineColor,
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.miniPaperAccent,
                              { backgroundColor: miniAccent },
                            ]}
                          />
                          <View
                            style={[
                              styles.miniPaperLine,
                              {
                                backgroundColor: isDark
                                  ? 'rgba(255,255,255,0.28)'
                                  : 'rgba(0,0,0,0.18)',
                              },
                            ]}
                          />
                          <View
                            style={[
                              styles.miniPaperLineShort,
                              {
                                backgroundColor: isDark
                                  ? 'rgba(255,255,255,0.18)'
                                  : 'rgba(0,0,0,0.12)',
                              },
                            ]}
                          />
                        </View>

                        <View style={styles.themeCardFooter}>
                          <ThemedText
                            numberOfLines={1}
                            style={[
                              styles.themeCardLabel,
                              { color: selected ? primaryColor : textColor },
                            ]}
                          >
                            {option.label}
                          </ThemedText>
                          {selected ? (
                            <CheckCircleIcon
                              size={16}
                              weight="fill"
                              color={primaryColor}
                            />
                          ) : null}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.sectionBlock}>
                <ThemedText style={[styles.sectionLabel, { color: textColor }]}>
                  طريقة التصفح
                </ThemedText>

                <View style={styles.cardList} accessibilityRole="radiogroup">
                  {READING_MODE_OPTIONS.map((modeOption) => {
                    const selected = readingModeValue === modeOption.id;
                    const ModeIcon = modeOption.Icon;
                    return (
                      <Pressable
                        key={modeOption.id}
                        onPress={() => setReadingModeValue(modeOption.id)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        style={({ pressed }) => [
                          styles.selectCard,
                          {
                            backgroundColor: selected
                              ? primaryColor + '12'
                              : cardColor,
                            borderColor: selected
                              ? primaryColor
                              : hairlineColor,
                            borderWidth: selected ? 1.5 : 1,
                            opacity: pressed ? 0.78 : 1,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.cardIconBadge,
                            {
                              backgroundColor: selected
                                ? primaryColor + '20'
                                : subtleSurface,
                            },
                          ]}
                        >
                          <ModeIcon
                            size={20}
                            color={selected ? primaryColor : iconColor}
                          />
                        </View>

                        <View style={styles.selectCardBody}>
                          <ThemedText
                            style={[
                              styles.selectCardTitle,
                              { color: selected ? primaryColor : textColor },
                            ]}
                          >
                            {modeOption.label}
                          </ThemedText>
                          <ThemedText
                            style={[
                              styles.selectCardSubtitle,
                              { color: iconColor },
                            ]}
                          >
                            {modeOption.description}
                          </ThemedText>
                        </View>

                        {selected ? (
                          <CheckCircleIcon
                            size={22}
                            weight="fill"
                            color={primaryColor}
                          />
                        ) : (
                          <View
                            style={[
                              styles.radioEmpty,
                              { borderColor: hairlineColor },
                            ]}
                          />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </>
          ) : null}

          {step === 3 ? (
            <View style={styles.readyStep}>
              <View
                style={[
                  styles.emblemOuter,
                  { backgroundColor: primaryColor + '14' },
                ]}
              >
                <View
                  style={[
                    styles.emblemInner,
                    { backgroundColor: primaryColor + '24' },
                  ]}
                >
                  <SparkleIcon size={28} weight="fill" color={primaryColor} />
                </View>
              </View>

              <View style={styles.readyHeader}>
                <ThemedText style={[styles.readyHeading, { color: textColor }]}>
                  مصحفك جاهز للقراءة
                </ThemedText>
                <ThemedText
                  style={[styles.readySubheading, { color: iconColor }]}
                >
                  تم حفظ اختياراتك ويمكنك تعديلها لاحقًا من الإعدادات
                </ThemedText>
              </View>

              <View
                style={[
                  styles.summaryCard,
                  {
                    backgroundColor: cardColor,
                    borderColor: hairlineColor,
                  },
                ]}
              >
                <View style={styles.summaryRow}>
                  <View style={styles.summaryRowLeading}>
                    <BookBookmarkIcon size={18} color={primaryColor} />
                    <ThemedText
                      style={[styles.summaryKey, { color: iconColor }]}
                    >
                      الرواية
                    </ThemedText>
                  </View>
                  <ThemedText
                    style={[styles.summaryVal, { color: textColor }]}
                    numberOfLines={1}
                  >
                    {activeEdition.fullLabel}
                  </ThemedText>
                </View>

                <View
                  style={[
                    styles.summaryDivider,
                    { backgroundColor: hairlineColor },
                  ]}
                />

                <View style={styles.summaryRow}>
                  <View style={styles.summaryRowLeading}>
                    <PaletteIcon size={18} color={primaryColor} />
                    <ThemedText
                      style={[styles.summaryKey, { color: iconColor }]}
                    >
                      المظهر
                    </ThemedText>
                  </View>
                  <ThemedText
                    style={[styles.summaryVal, { color: textColor }]}
                    numberOfLines={1}
                  >
                    {activeAppearanceLabel}
                  </ThemedText>
                </View>

                <View
                  style={[
                    styles.summaryDivider,
                    { backgroundColor: hairlineColor },
                  ]}
                />

                <View style={styles.summaryRow}>
                  <View style={styles.summaryRowLeading}>
                    <ArrowsLeftRightIcon size={18} color={primaryColor} />
                    <ThemedText
                      style={[styles.summaryKey, { color: iconColor }]}
                    >
                      التصفح
                    </ThemedText>
                  </View>
                  <ThemedText
                    style={[styles.summaryVal, { color: textColor }]}
                    numberOfLines={1}
                  >
                    {activeModeLabel}
                  </ThemedText>
                </View>
              </View>

              <Pressable
                onPress={() => completeOnboarding(true)}
                accessibilityRole="button"
                accessibilityLabel="القراءة دون اتصال: نزّل التفاسير والبيانات الآن"
                style={({ pressed }) => [
                  styles.downloadCard,
                  {
                    backgroundColor: primaryColor + '10',
                    borderColor: primaryColor + '30',
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBadge,
                    { backgroundColor: primaryColor + '1E' },
                  ]}
                >
                  <DownloadSimpleIcon size={20} color={primaryColor} />
                </View>
                <View style={styles.downloadCardBody}>
                  <ThemedText
                    style={[styles.downloadTitle, { color: primaryColor }]}
                  >
                    القراءة دون اتصال
                  </ThemedText>
                  <ThemedText
                    style={[styles.downloadSubtitle, { color: iconColor }]}
                  >
                    نزّل التفاسير والبيانات الآن للوصول السريع دون إنترنت
                  </ThemedText>
                </View>
                <ArrowLeftIcon size={18} color={primaryColor} />
              </Pressable>
            </View>
          ) : null}
        </Animated.View>
      </ScrollView>

      {/* Docked bottom thumb-zone footer */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: cardColor,
            borderTopColor: hairlineColor,
            paddingBottom: Math.max(insets.bottom, 16),
          },
        ]}
      >
        <View style={styles.footerInner}>
          {step === 0 ? (
            <Pressable
              onPress={handleNext}
              accessibilityRole="button"
              accessibilityLabel="ابدأ الإعداد"
              style={({ pressed }) => [
                styles.primaryCta,
                {
                  backgroundColor: primaryColor,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <ThemedText style={styles.primaryCtaText}>
                ابدأ الإعداد
              </ThemedText>
              <ArrowLeftIcon size={18} color="#ffffff" />
            </Pressable>
          ) : (
            <View style={styles.footerRow}>
              <Pressable
                onPress={handleBack}
                accessibilityRole="button"
                accessibilityLabel="السابق"
                style={({ pressed }) => [
                  styles.backBtn,
                  {
                    borderColor: hairlineColor,
                    backgroundColor: pressed ? subtleSurface : 'transparent',
                  },
                ]}
              >
                <ArrowRightIcon size={18} color={textColor} />
                <ThemedText style={[styles.backBtnText, { color: textColor }]}>
                  السابق
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={handleNext}
                accessibilityRole="button"
                accessibilityLabel={step === 3 ? 'ابدأ القراءة الآن' : 'التالي'}
                style={({ pressed }) => [
                  styles.primaryCta,
                  styles.nextBtnFlex,
                  {
                    backgroundColor: primaryColor,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <ThemedText style={styles.primaryCtaText}>
                  {step === 3 ? 'ابدأ القراءة الآن' : 'التالي'}
                </ThemedText>
                {step < 3 ? <ArrowLeftIcon size={18} color="#ffffff" /> : null}
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
  },
  topBar: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 16,
  },
  progressGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressSegments: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  progressSegment: {
    height: 4,
    borderRadius: 999,
  },
  stepCounter: {
    fontSize: 12,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  skipBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    fontSize: 14,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  scrollContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  stepContainer: {
    gap: 18,
  },
  previewCard: {
    width: '100%',
    direction: 'ltr',
    overflow: 'hidden',
    borderWidth: 1,
    paddingVertical: 6,
  },
  stepHeader: {
    gap: 4,
  },
  heading: {
    fontSize: 24,
    lineHeight: 34,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    includeFontPadding: false,
  },
  subheading: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
  highlightsCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightTextCol: {
    flex: 1,
    gap: 2,
  },
  highlightTitle: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    includeFontPadding: false,
  },
  highlightDesc: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
  cardList: {
    gap: 10,
  },
  selectCard: {
    minHeight: 64,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectCardBody: {
    flex: 1,
    gap: 2,
  },
  selectCardTitle: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    includeFontPadding: false,
  },
  selectCardSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
  radioEmpty: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    includeFontPadding: false,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeCard: {
    flex: 1,
    borderRadius: 14,
    padding: 10,
    gap: 10,
  },
  miniPaper: {
    height: 52,
    borderRadius: 10,
    borderWidth: 1,
    padding: 8,
    justifyContent: 'center',
    gap: 5,
  },
  miniPaperAccent: {
    width: '45%',
    height: 5,
    borderRadius: 999,
  },
  miniPaperLine: {
    width: '85%',
    height: 4,
    borderRadius: 999,
  },
  miniPaperLineShort: {
    width: '60%',
    height: 4,
    borderRadius: 999,
  },
  themeCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  themeCardLabel: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  readyStep: {
    paddingTop: 12,
    gap: 18,
    alignItems: 'stretch',
  },
  emblemOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyHeader: {
    gap: 6,
    alignItems: 'center',
  },
  readyHeading: {
    fontSize: 24,
    lineHeight: 34,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'center',
    includeFontPadding: false,
  },
  readySubheading: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'center',
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryRowLeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryKey: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  summaryVal: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'right',
    includeFontPadding: false,
  },
  summaryDivider: {
    height: StyleSheet.hairlineWidth,
  },
  downloadCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  downloadCardBody: {
    flex: 1,
    gap: 2,
  },
  downloadTitle: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    includeFontPadding: false,
  },
  downloadSubtitle: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
  footer: {
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerInner: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  backBtnText: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  primaryCta: {
    minHeight: 52,
    borderRadius: 14,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  nextBtnFlex: {
    flex: 1,
  },
  primaryCtaText: {
    color: '#ffffff',
    fontSize: 16,
    lineHeight: 22,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
});
