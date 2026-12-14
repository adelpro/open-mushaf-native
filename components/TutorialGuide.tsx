import React from 'react';
import { Pressable, StyleSheet, useColorScheme, View } from 'react-native';

import { useRouter } from 'expo-router';
import { useAtom, useAtomValue, useSetAtom } from 'jotai/react';
import { OpenQuranViewRN } from 'open-quran-view/view/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { MUSHAF_EDITIONS } from '@/constants';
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

type AppearanceChoice = 'emerald' | 'minimal' | 'sepia';

const APPEARANCE_OPTIONS: readonly {
  id: AppearanceChoice;
  label: string;
  swatchLight: string;
  swatchDark: string;
}[] = [
  {
    id: 'emerald',
    label: 'زمردي',
    swatchLight: '#F9F6EF',
    swatchDark: '#1A1A1A',
  },
  {
    id: 'minimal',
    label: 'أبيض بسيط',
    swatchLight: '#fafaf9',
    swatchDark: '#1a1a2e',
  },
  {
    id: 'sepia',
    label: 'ورقي',
    swatchLight: '#F4E8D1',
    swatchDark: '#2E261C',
  },
];

/**
 * First-run setup anchored on a live `<OpenQuranViewRN page={1} />` preview
 * so users see authentic ayah markers and typography update as they configure
 * Riwaya, theme, and reading mode.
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
      {/* Live Page 1 preview with authentic OpenQuranViewRN ayah markers */}
      <View style={[styles.previewPane, { backgroundColor: previewBg }]}>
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

      {/* Calm docked setup sheet */}
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: cardColor,
            borderTopColor: hairlineColor,
            paddingBottom: Math.max(insets.bottom, 18),
          },
        ]}
      >
        <View style={styles.sheetInner}>
          <View style={styles.headerBlock}>
            <ThemedText style={[styles.heading, { color: textColor }]}>
              اختر مصحفك
            </ThemedText>
            <ThemedText style={[styles.subheading, { color: iconColor }]}>
              اضبط الرواية والمظهر وشاهد الصفحة تتغيّر مباشرة
            </ThemedText>
          </View>

          {/* Riwaya selector */}
          <View style={styles.group}>
            <ThemedText style={[styles.groupLabel, { color: iconColor }]}>
              الرواية
            </ThemedText>
            <View style={styles.riwayaGrid} accessibilityRole="radiogroup">
              {MUSHAF_EDITIONS.map((edition) => {
                const selected = (mushafRiwayaValue ?? 'hafs') === edition.id;
                return (
                  <Pressable
                    key={edition.id}
                    onPress={() => setMushafRiwayaValue(edition.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    style={({ pressed }) => [
                      styles.choiceBtn,
                      styles.riwayaBtn,
                      {
                        borderColor: selected ? primaryColor : hairlineColor,
                        backgroundColor: selected
                          ? primaryColor + '14'
                          : 'transparent',
                        opacity: pressed ? 0.72 : 1,
                      },
                    ]}
                  >
                    <ThemedText
                      numberOfLines={1}
                      style={[
                        styles.choiceTitle,
                        { color: selected ? primaryColor : textColor },
                      ]}
                    >
                      {edition.title} · {edition.subtitle}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Theme + Reading mode */}
          <View style={styles.splitRow}>
            <View style={[styles.group, { flex: 3 }]}>
              <ThemedText style={[styles.groupLabel, { color: iconColor }]}>
                المظهر
              </ThemedText>
              <View style={styles.inlineRow} accessibilityRole="radiogroup">
                {APPEARANCE_OPTIONS.map((option) => {
                  const selected = activeAppearance === option.id;
                  const swatch = isDark
                    ? option.swatchDark
                    : option.swatchLight;
                  return (
                    <Pressable
                      key={option.id}
                      onPress={() => handleAppearanceSelect(option.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      style={({ pressed }) => [
                        styles.choiceBtn,
                        styles.compactChoice,
                        {
                          borderColor: selected ? primaryColor : hairlineColor,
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
                            backgroundColor: swatch,
                            borderColor: hairlineColor,
                          },
                        ]}
                      />
                      <ThemedText
                        numberOfLines={1}
                        style={[
                          styles.compactLabel,
                          { color: selected ? primaryColor : textColor },
                        ]}
                      >
                        {option.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={[styles.group, { flex: 2 }]}>
              <ThemedText style={[styles.groupLabel, { color: iconColor }]}>
                التصفح
              </ThemedText>
              <View style={styles.inlineRow} accessibilityRole="radiogroup">
                {(
                  [
                    { id: 'horizontal', label: 'أفقي' },
                    { id: 'vertical', label: 'عمودي' },
                  ] as const
                ).map((modeOption) => {
                  const selected = readingModeValue === modeOption.id;
                  return (
                    <Pressable
                      key={modeOption.id}
                      onPress={() => setReadingModeValue(modeOption.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      style={({ pressed }) => [
                        styles.choiceBtn,
                        styles.compactChoice,
                        {
                          borderColor: selected ? primaryColor : hairlineColor,
                          backgroundColor: selected
                            ? primaryColor + '14'
                            : 'transparent',
                          opacity: pressed ? 0.72 : 1,
                        },
                      ]}
                    >
                      <ThemedText
                        numberOfLines={1}
                        style={[
                          styles.compactLabel,
                          { color: selected ? primaryColor : textColor },
                        ]}
                      >
                        {modeOption.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>

          <Pressable
            onPress={() => completeOnboarding(false)}
            accessibilityRole="button"
            accessibilityLabel="افتح المصحف"
            style={({ pressed }) => [
              styles.primaryCta,
              {
                backgroundColor: primaryColor,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <ThemedText style={styles.primaryCtaText}>افتح المصحف</ThemedText>
          </Pressable>

          <Pressable
            onPress={() => completeOnboarding(true)}
            accessibilityRole="button"
            accessibilityLabel="تنزيل المصحف والتفاسير دون اتصال"
            style={({ pressed }) => [
              styles.secondaryAction,
              { opacity: pressed ? 0.65 : 1 },
            ]}
          >
            <ThemedText
              style={[styles.secondaryActionText, { color: primaryColor }]}
            >
              تنزيل المصحف والتفاسير دون اتصال
            </ThemedText>
          </Pressable>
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
  previewPane: {
    flex: 1,
    width: '100%',
    direction: 'ltr',
    overflow: 'hidden',
    paddingVertical: 6,
  },
  sheet: {
    width: '100%',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 16,
    paddingHorizontal: 20,
  },
  sheetInner: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    gap: 12,
  },
  headerBlock: {
    gap: 2,
  },
  heading: {
    fontSize: 20,
    lineHeight: 28,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    includeFontPadding: false,
  },
  subheading: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'left',
  },
  group: {
    gap: 6,
  },
  groupLabel: {
    fontSize: 12,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
    includeFontPadding: false,
  },
  riwayaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  riwayaBtn: {
    width: '48%',
    flexGrow: 1,
    minHeight: 42,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  splitRow: {
    flexDirection: 'row',
    gap: 10,
  },
  inlineRow: {
    flexDirection: 'row',
    gap: 6,
  },
  choiceBtn: {
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactChoice: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: 6,
    paddingVertical: 6,
    flexDirection: 'row',
    gap: 5,
  },
  choiceTitle: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  compactLabel: {
    fontSize: 12,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
  },
  primaryCta: {
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    paddingHorizontal: 20,
  },
  primaryCtaText: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: 'Tajawal_700Bold',
    includeFontPadding: false,
  },
  secondaryAction: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  secondaryActionText: {
    fontSize: 13,
    fontFamily: 'Tajawal_500Medium',
    includeFontPadding: false,
  },
});
