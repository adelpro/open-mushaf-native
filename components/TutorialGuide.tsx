import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useColorScheme,
  View,
} from 'react-native';

import { useRouter } from 'expo-router';
import { useAtom, useSetAtom } from 'jotai/react';
import {
  BookOpenIcon,
  CheckIcon,
  DownloadSimpleIcon,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SegmentedControl } from '@/components/SegmentControl';
import { ThemedButton } from '@/components/ThemedButton';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { READING_THEME_KEYS, riwayaOptions } from '@/constants';
import { READING_THEMES } from '@/constants/readingThemes';
import { useColors } from '@/hooks';
import {
  currentAppVersion,
  finishedTutorial,
  firstLaunchSeenDownloads,
  mushafRiwaya,
  readingTheme,
} from '@/jotai/atoms';
import { getAppVersion, RiwayaByIndice, RiwayaByValue } from '@/utils';

const TOTAL_STEPS = 3;

const THEME_LABELS: Record<string, string> = {
  default: 'عادي',
  sepia: 'ورقي',
  highContrast: 'تباين عالٍ',
};

/**
 * Minimalist 3-step editorial onboarding grounded in DESIGN.md:
 * Step 1: Quiet invitation + tactile word-tap tafseer preview.
 * Step 2: Live-tinted paper & Riwaya selection.
 * Step 3: Clear call to action to start reading or download offline packs.
 */
export function TutorialGuide() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const {
    backgroundColor,
    cardColor,
    ivoryColor,
    primaryColor,
    secondaryColor,
    textColor,
    iconColor,
  } = useColors();

  const [step, setStep] = useState(0);
  const [demoRevealed, setDemoRevealed] = useState(false);

  const [mushafRiwayaValue, setMushafRiwayaValue] = useAtom(mushafRiwaya);
  const [readingThemeValue, setReadingThemeValue] = useAtom(readingTheme);

  const setFinishedTutorial = useSetAtom(finishedTutorial);
  const setFirstLaunchSeen = useSetAtom(firstLaunchSeenDownloads);
  const setCurrentVersionValue = useSetAtom(currentAppVersion);

  const activePaperBg =
    readingThemeValue === 'default'
      ? colorScheme === 'dark'
        ? '#1C1C1E'
        : ivoryColor
      : colorScheme === 'dark'
        ? '#1C1C1E'
        : READING_THEMES[readingThemeValue]?.backgroundColor || ivoryColor;

  const riwayaLabel =
    mushafRiwayaValue === 'warsh' ? 'ورش عن نافع' : 'حفص عن عاصم';
  const themeLabel = THEME_LABELS[readingThemeValue] ?? 'عادي';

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

  return (
    <ThemedView
      style={[
        styles.root,
        {
          backgroundColor,
          paddingTop: Math.max(insets.top, 12),
          paddingBottom: Math.max(insets.bottom, 16),
        },
      ]}
    >
      {/* Top hairline progress & skip */}
      <View style={styles.topBar}>
        <View style={styles.stepTrack}>
          {Array.from({ length: TOTAL_STEPS }, (_, idx) => (
            <Pressable
              key={idx}
              onPress={() => setStep(idx)}
              accessibilityRole="button"
              accessibilityLabel={`الخطوة ${idx + 1} من ${TOTAL_STEPS}`}
              hitSlop={8}
              style={[
                styles.stepSegment,
                {
                  width: idx === step ? 28 : 14,
                  backgroundColor:
                    idx === step
                      ? primaryColor
                      : idx < step
                        ? primaryColor + '70'
                        : secondaryColor + '55',
                },
              ]}
            />
          ))}
        </View>

        <Pressable
          onPress={() => completeOnboarding(false)}
          style={({ pressed }) => [
            styles.skipBtn,
            { opacity: pressed ? 0.65 : 1 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="تخطي الإعداد"
        >
          <ThemedText style={[styles.skipText, { color: primaryColor }]}>
            تخطي
          </ThemedText>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {step === 0 && (
          <View style={styles.stepBody}>
            <View style={styles.invitationHero}>
              <ThemedText style={[styles.bismillah, { color: textColor }]}>
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </ThemedText>
              <View
                style={[styles.brassRule, { backgroundColor: secondaryColor }]}
              />
              <ThemedText style={[styles.brandWordmark, { color: textColor }]}>
                مُبين
              </ThemedText>
              <ThemedText style={[styles.leadText, { color: iconColor }]}>
                مصحفك اليومي — قراءة صافية، تفسير باللمس، وتلاوة متزامنة
              </ThemedText>
            </View>

            {/* Tactile interactive verse micro-card */}
            <Pressable
              onPress={() => setDemoRevealed((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel="تجربة عرض التفسير بالضغط على الكلمة"
              style={({ pressed }) => [
                styles.demoCard,
                {
                  backgroundColor: cardColor,
                  borderColor: demoRevealed
                    ? primaryColor + '55'
                    : secondaryColor + '55',
                  opacity: pressed ? 0.88 : 1,
                },
              ]}
            >
              <ThemedText style={[styles.demoVerse, { color: textColor }]}>
                الْحَمْدُ لِلَّهِ رَبِّ{' '}
                <ThemedText
                  style={[
                    styles.demoHighlightedWord,
                    {
                      color: primaryColor,
                      backgroundColor: secondaryColor + '33',
                    },
                  ]}
                >
                  الْعَالَمِينَ
                </ThemedText>
              </ThemedText>

              <View
                style={[
                  styles.demoGlossBox,
                  {
                    backgroundColor: demoRevealed
                      ? primaryColor + '10'
                      : ivoryColor,
                    borderColor: demoRevealed
                      ? primaryColor + '33'
                      : iconColor + '22',
                  },
                ]}
              >
                <ThemedText
                  style={[
                    styles.demoGlossText,
                    {
                      color: demoRevealed ? textColor : iconColor,
                    },
                  ]}
                >
                  {demoRevealed
                    ? '«الْعَالَمِينَ»: كل ما سوى الله من الخلق — هكذا يظهر التفسير والتلاوة عند لمس أي كلمة.'
                    : 'اضغط على الكلمة المظلّلة لتجربة التفسير الفوري'}
                </ThemedText>
              </View>
            </Pressable>
          </View>
        )}

        {step === 1 && (
          <View style={styles.stepBody}>
            <View style={styles.stepHeader}>
              <ThemedText style={[styles.stepTitle, { color: textColor }]}>
                اختر مصحفك
              </ThemedText>
              <ThemedText style={[styles.stepSubtitle, { color: iconColor }]}>
                حدّد الرواية ومظهر الصفحة المريح لعينيك
              </ThemedText>
            </View>

            {/* Live mini-mushaf paper preview */}
            <View
              style={[
                styles.paperPreview,
                {
                  backgroundColor: activePaperBg,
                  borderColor: secondaryColor + '66',
                },
              ]}
            >
              <ThemedText
                style={[styles.paperRiwayaCaption, { color: primaryColor }]}
              >
                {riwayaLabel}
              </ThemedText>
              <ThemedText style={[styles.paperAyah, { color: textColor }]}>
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿١﴾{'\n'}الْحَمْدُ
                لِلَّهِ رَبِّ الْعَالَمِينَ ﴿٢﴾
              </ThemedText>
            </View>

            <View
              style={[
                styles.optionCard,
                {
                  backgroundColor: cardColor,
                  borderColor: iconColor + '26',
                },
              ]}
            >
              <ThemedText type="defaultSemiBold" style={styles.optionLabel}>
                الرواية
              </ThemedText>
              <SegmentedControl
                options={riwayaOptions}
                initialSelectedIndex={RiwayaByIndice(mushafRiwayaValue)}
                activeColor={primaryColor}
                textColor={primaryColor}
                onSelectionChange={(idx) =>
                  setMushafRiwayaValue(RiwayaByValue(idx))
                }
              />
            </View>

            <View
              style={[
                styles.optionCard,
                {
                  backgroundColor: cardColor,
                  borderColor: iconColor + '26',
                },
              ]}
            >
              <ThemedText type="defaultSemiBold" style={styles.optionLabel}>
                مظهر الصفحة
              </ThemedText>
              <View style={styles.themeRow}>
                {READING_THEME_KEYS.map((key) => {
                  const selected = readingThemeValue === key;
                  const swatchColor =
                    key === 'default'
                      ? colorScheme === 'dark'
                        ? '#1C1C1E'
                        : ivoryColor
                      : READING_THEMES[key]?.backgroundColor || ivoryColor;

                  return (
                    <Pressable
                      key={key}
                      onPress={() => setReadingThemeValue(key)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      style={({ pressed }) => [
                        styles.themeOption,
                        {
                          borderColor: selected
                            ? primaryColor
                            : iconColor + '33',
                          backgroundColor: selected
                            ? primaryColor + '14'
                            : 'transparent',
                          opacity: pressed ? 0.78 : 1,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.swatch,
                          {
                            backgroundColor: swatchColor,
                            borderColor: iconColor + '44',
                          },
                        ]}
                      />
                      <ThemedText
                        numberOfLines={1}
                        style={[
                          styles.themeLabel,
                          { color: selected ? primaryColor : textColor },
                        ]}
                      >
                        {THEME_LABELS[key] ?? key}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepBody}>
            <View style={styles.readyCenter}>
              <View
                style={[
                  styles.readyBadge,
                  {
                    backgroundColor: primaryColor + '14',
                    borderColor: primaryColor + '40',
                  },
                ]}
              >
                <CheckIcon size={26} weight="bold" color={primaryColor} />
              </View>

              <ThemedText style={[styles.stepTitle, { color: textColor }]}>
                كل شيء جاهز
              </ThemedText>

              <View
                style={[
                  styles.summaryPill,
                  {
                    backgroundColor: cardColor,
                    borderColor: secondaryColor + '66',
                  },
                ]}
              >
                <ThemedText
                  style={[styles.summaryPillText, { color: primaryColor }]}
                >
                  {riwayaLabel} · {themeLabel}
                </ThemedText>
              </View>

              <ThemedText style={[styles.readyCopy, { color: iconColor }]}>
                ابدأ القراءة فورًا مع الحفظ التلقائي أثناء التصفح، أو نزّل
                المصحف والتفاسير كاملة للقراءة دون اتصال.
              </ThemedText>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom CTA Footer */}
      {step === 0 && (
        <View style={styles.footerSingle}>
          <ThemedButton
            inline
            variant="primary"
            style={styles.fullRowButton}
            onPress={() => setStep(1)}
            accessibilityLabel="المتابعة"
          >
            {'المتابعة'}
          </ThemedButton>
        </View>
      )}

      {step === 1 && (
        <View style={styles.footerRow}>
          <ThemedButton
            inline
            variant="outlined-primary"
            style={styles.equalButton}
            onPress={() => setStep(0)}
            accessibilityLabel="السابق"
          >
            {'السابق'}
          </ThemedButton>
          <ThemedButton
            inline
            variant="primary"
            style={styles.equalButton}
            onPress={() => setStep(2)}
            accessibilityLabel="التالي"
          >
            {'التالي'}
          </ThemedButton>
        </View>
      )}

      {step === 2 && (
        <View style={styles.footerStack}>
          <ThemedButton
            inline
            variant="primary"
            style={styles.fullRowButton}
            onPress={() => completeOnboarding(false)}
            accessibilityLabel="ابدأ القراءة الآن"
          >
            <BookOpenIcon size={18} color="#ffffff" />
            {'ابدأ القراءة الآن'}
          </ThemedButton>

          <View style={styles.footerRowInner}>
            <ThemedButton
              inline
              variant="outlined-primary"
              style={styles.equalButton}
              onPress={() => setStep(1)}
              accessibilityLabel="السابق"
            >
              {'السابق'}
            </ThemedButton>
            <ThemedButton
              inline
              variant="outlined-primary"
              style={styles.equalButton}
              onPress={() => completeOnboarding(true)}
              accessibilityLabel="تنزيل المصحف والتفاسير"
            >
              <DownloadSimpleIcon size={18} color={primaryColor} />
              {'التنزيلات'}
            </ThemedButton>
          </View>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  topBar: {
    width: '100%',
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  stepTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepSegment: {
    height: 3,
    borderRadius: 2,
  },
  skipBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  skipText: {
    fontSize: 15,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  scroll: {
    width: '100%',
    maxWidth: 520,
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  stepBody: {
    gap: 18,
  },
  invitationHero: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  bismillah: {
    fontSize: 28,
    lineHeight: 46,
    fontFamily: 'Amiri_400Regular',
    textAlign: 'center',
  },
  brassRule: {
    width: 48,
    height: 1.5,
    borderRadius: 1,
  },
  brandWordmark: {
    fontSize: 24,
    lineHeight: 32,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'center',
    includeFontPadding: false,
  },
  leadText: {
    fontSize: 15,
    lineHeight: 24,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'center',
  },
  demoCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
    gap: 14,
    alignItems: 'center',
  },
  demoVerse: {
    fontSize: 24,
    lineHeight: 40,
    fontFamily: 'Amiri_400Regular',
    textAlign: 'center',
  },
  demoHighlightedWord: {
    fontFamily: 'Amiri_400Regular',
    borderRadius: 6,
  },
  demoGlossBox: {
    width: '100%',
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  demoGlossText: {
    fontSize: 13,
    lineHeight: 21,
    fontFamily: 'Tajawal_500Medium',
    textAlign: 'center',
    includeFontPadding: false,
  },
  stepHeader: {
    alignItems: 'center',
    gap: 4,
  },
  stepTitle: {
    fontSize: 22,
    lineHeight: 30,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'center',
    includeFontPadding: false,
  },
  stepSubtitle: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'center',
  },
  paperPreview: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 8,
    alignItems: 'center',
  },
  paperRiwayaCaption: {
    fontSize: 12,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  paperAyah: {
    fontSize: 21,
    lineHeight: 38,
    fontFamily: 'Amiri_400Regular',
    textAlign: 'center',
  },
  optionCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    gap: 10,
  },
  optionLabel: {
    fontSize: 15,
    textAlign: 'left',
    includeFontPadding: false,
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },
  themeOption: {
    flex: 1,
    minHeight: 58,
    borderRadius: 10,
    borderWidth: 1.5,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  swatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  themeLabel: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  readyCenter: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
  },
  readyBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryPill: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  summaryPillText: {
    fontSize: 14,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  readyCopy: {
    fontSize: 15,
    lineHeight: 24,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'center',
  },
  footerSingle: {
    width: '100%',
    maxWidth: 520,
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  footerRow: {
    width: '100%',
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  footerStack: {
    width: '100%',
    maxWidth: 520,
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  footerRowInner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  fullRowButton: {
    width: '100%',
    minHeight: 48,
  },
  equalButton: {
    flex: 1,
    minHeight: 48,
    alignSelf: 'stretch',
  },
});
