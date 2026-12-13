import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';

import { useRouter } from 'expo-router';
import { useAtom, useSetAtom } from 'jotai/react';
import {
  BellIcon,
  BookOpenIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckCircleIcon,
  ColumnsIcon,
  DownloadSimpleIcon,
  HeadphonesIcon,
  SparkleIcon,
  WifiHighIcon,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SegmentedControl } from '@/components/SegmentControl';
import { ThemedButton } from '@/components/ThemedButton';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { NativeSwitch } from '@/components/ui';
import {
  READING_THEME_KEYS,
  READING_THEME_LABELS,
  riwayaOptions,
} from '@/constants';
import { READING_THEMES } from '@/constants/readingThemes';
import { useColors } from '@/hooks';
import {
  currentAppVersion,
  dailyTrackerCompleted,
  finishedTutorial,
  firstLaunchSeenDownloads,
  mushafRiwaya,
  readingMode,
  readingTheme,
  remindersAtom,
  selectedRecitationId,
} from '@/jotai/atoms';
import { getAppVersion, RiwayaByIndice, RiwayaByValue } from '@/utils';
import { FALLBACK_ITQAN_RECITATIONS } from '@/utils/itqanAudio';
import {
  requestNotificationPermissions,
  syncWirdReminders,
} from '@/utils/notifications';
import {
  getReadingModeByIndex,
  getReadingModeIndex,
} from '@/utils/readingMode';

const TOTAL_STEPS = 3;
const READING_MODE_OPTIONS = ['أفقي (تقليب)', 'عمودي (تمرير)'];

const FEATURE_CARDS = [
  {
    key: 'vector',
    title: 'عرض متجهي فائق الوضوح',
    subtitle:
      'صفحات دقيقة مع عرض صفحتين تلقائيًا للأجهزة اللوحية والشاشات الواسعة.',
    Icon: BookOpenIcon,
  },
  {
    key: 'tafseer',
    title: 'تفسير وتلاوة باللمس',
    subtitle:
      'اضغط على أي كلمة لعرض التفاسير المعتمدة أو الاستماع الفوري للآية.',
    Icon: ColumnsIcon,
  },
  {
    key: 'audio',
    title: 'مشغل تلاوة إتقان المدمج',
    subtitle: 'متابعة متزامنة مع سرعة التلاوة والتكرار والتخزين التلقائي.',
    Icon: HeadphonesIcon,
  },
  {
    key: 'offline',
    title: 'خفيف ويعمل دون اتصال',
    subtitle: 'ابدأ فورًا بـ 0 MB مع حفظ تلقائي أثناء القراءة أو تنزيل كامل.',
    Icon: DownloadSimpleIcon,
  },
] as const;

/**
 * Interactive 3-step onboarding & setup wizard for Open Mushaf - Mubin.
 * Replaces legacy screenshot slides with live customization of reading defaults,
 * Itqan reciter selection, offline strategy, and optional Daily Wird reminders.
 */
export function TutorialGuide() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;
  const colorScheme = useColorScheme();
  const { backgroundColor, cardColor, primaryColor, textColor, iconColor } =
    useColors();

  const [step, setStep] = useState(0);
  const [offlineChoice, setOfflineChoice] = useState<'online' | 'download'>(
    'online',
  );
  const [wirdEnabled, setWirdEnabled] = useState(false);

  const [mushafRiwayaValue, setMushafRiwayaValue] = useAtom(mushafRiwaya);
  const [readingThemeValue, setReadingThemeValue] = useAtom(readingTheme);
  const [readingModeValue, setReadingModeValue] = useAtom(readingMode);
  const [recitationId, setRecitationId] = useAtom(selectedRecitationId);
  const [reminders, setReminders] = useAtom(remindersAtom);
  const [dailyCompleted] = useAtom(dailyTrackerCompleted);

  const setFinishedTutorial = useSetAtom(finishedTutorial);
  const setFirstLaunchSeen = useSetAtom(firstLaunchSeenDownloads);
  const setCurrentVersionValue = useSetAtom(currentAppVersion);

  const activeThemePreview = useMemo(() => {
    if (colorScheme === 'dark') {
      return {
        bg: '#161b18',
        text: '#f3f1e8',
        accent: '#6dc4a2',
      };
    }
    const cfg = READING_THEMES[readingThemeValue] || READING_THEMES.default;
    return {
      bg: cfg.backgroundColor || '#faf6ec',
      text: '#1c2420',
      accent: primaryColor,
    };
  }, [colorScheme, primaryColor, readingThemeValue]);

  const completeOnboarding = async (goToDownloads: boolean) => {
    setFinishedTutorial(true);
    setFirstLaunchSeen(true);
    setCurrentVersionValue(getAppVersion());

    if (wirdEnabled && Platform.OS !== 'web') {
      try {
        const granted = await requestNotificationPermissions();
        const nextReminders = reminders.map((r) =>
          r.preset === 'wird' ? { ...r, enabled: true } : r,
        );
        setReminders(nextReminders);
        if (granted) {
          await syncWirdReminders(nextReminders, dailyCompleted.value > 0);
        }
      } catch {
        // Ignore notification setup errors during onboarding completion.
      }
    }

    if (goToDownloads) {
      router.replace('/downloads?firstLaunch=1');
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
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      {/* Top Progress + Skip Bar */}
      <View style={styles.topBar}>
        <View style={styles.stepPills}>
          {Array.from({ length: TOTAL_STEPS }, (_, idx) => (
            <Pressable
              key={idx}
              onPress={() => setStep(idx)}
              accessibilityRole="button"
              accessibilityLabel={`الخطوة ${idx + 1} من ${TOTAL_STEPS}`}
              style={[
                styles.stepPill,
                {
                  backgroundColor:
                    idx === step
                      ? primaryColor
                      : idx < step
                        ? primaryColor + '77'
                        : iconColor + '33',
                  width: idx === step ? 28 : 12,
                },
              ]}
            />
          ))}
        </View>

        <Pressable
          onPress={() => {
            void completeOnboarding(false);
          }}
          style={({ pressed }) => [
            styles.skipBtn,
            { opacity: pressed ? 0.65 : 1 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="تخطي الإعداد والقراءة مباشرة"
        >
          <ThemedText style={[styles.skipText, { color: primaryColor }]}>
            تخطي
          </ThemedText>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {step === 0 && (
          <View style={styles.stepContainer}>
            <View
              style={[
                styles.heroCard,
                {
                  backgroundColor: cardColor,
                  borderColor: primaryColor + '33',
                },
              ]}
            >
              <View
                style={[
                  styles.heroBadge,
                  { backgroundColor: primaryColor + '18' },
                ]}
              >
                <SparkleIcon size={16} weight="fill" color={primaryColor} />
                <ThemedText
                  style={[styles.heroBadgeText, { color: primaryColor }]}
                >
                  المصحف المفتوح - مُبين
                </ThemedText>
              </View>

              <ThemedText style={[styles.bismillah, { color: textColor }]}>
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </ThemedText>
              <ThemedText style={[styles.heroSubtitle, { color: iconColor }]}>
                تجربة قراءة قرآنية متكاملة تجمع بين وضوح الخط المتجهي، والتفسير
                الفوري، وتلاوة إتقان، والعمل دون اتصال.
              </ThemedText>
            </View>

            <View style={[styles.featuresGrid, isWide && styles.featuresWide]}>
              {FEATURE_CARDS.map(({ key, title, subtitle, Icon }) => (
                <View
                  key={key}
                  style={[
                    styles.featureCard,
                    isWide && styles.featureCardWide,
                    {
                      backgroundColor: cardColor,
                      borderColor: iconColor + '22',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.featureIconBox,
                      { backgroundColor: primaryColor + '18' },
                    ]}
                  >
                    <Icon size={22} weight="duotone" color={primaryColor} />
                  </View>
                  <View style={styles.featureTextCol}>
                    <ThemedText
                      type="defaultSemiBold"
                      style={styles.featureTitle}
                    >
                      {title}
                    </ThemedText>
                    <ThemedText
                      style={[styles.featureSubtitle, { color: iconColor }]}
                    >
                      {subtitle}
                    </ThemedText>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {step === 1 && (
          <View style={styles.stepContainer}>
            <ThemedText type="subtitle" style={styles.stepHeading}>
              خصّص تجربة القراءة الافتراضية
            </ThemedText>
            <ThemedText style={[styles.stepLead, { color: iconColor }]}>
              جرّب الخيارات أدناه وشاهد التغيير مباشرة — يمكنك تعديلها لاحقًا من
              الإعدادات.
            </ThemedText>

            <View style={[styles.splitLayout, isWide && styles.splitWide]}>
              {/* Live Interactive Preview */}
              <View
                style={[
                  styles.previewCard,
                  isWide && styles.previewWide,
                  {
                    backgroundColor: activeThemePreview.bg,
                    borderColor: activeThemePreview.accent + '44',
                  },
                ]}
              >
                <View style={styles.previewMetaRow}>
                  <ThemedText
                    style={[
                      styles.previewPill,
                      {
                        color: activeThemePreview.accent,
                        borderColor: activeThemePreview.accent + '44',
                      },
                    ]}
                  >
                    {mushafRiwayaValue === 'warsh'
                      ? 'ورش عن نافع'
                      : 'حفص عن عاصم'}
                  </ThemedText>
                  <ThemedText
                    style={[
                      styles.previewPill,
                      {
                        color: activeThemePreview.accent,
                        borderColor: activeThemePreview.accent + '44',
                      },
                    ]}
                  >
                    {readingModeValue === 'vertical'
                      ? 'تمرير عمودي'
                      : 'تقليب أفقي'}
                  </ThemedText>
                </View>

                <ThemedText
                  style={[
                    styles.previewAyah,
                    { color: activeThemePreview.text },
                  ]}
                >
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿١﴾{'\n'}الْحَمْدُ
                  لِلَّهِ رَبِّ الْعَالَمِينَ ﴿٢﴾
                </ThemedText>
              </View>

              {/* Interactive Controls */}
              <View
                style={[styles.controlsStack, isWide && styles.controlsWide]}
              >
                <View
                  style={[
                    styles.controlCard,
                    {
                      backgroundColor: cardColor,
                      borderColor: iconColor + '22',
                    },
                  ]}
                >
                  <ThemedText
                    type="defaultSemiBold"
                    style={styles.controlLabel}
                  >
                    الرواية المعتمدة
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
                    styles.controlCard,
                    {
                      backgroundColor: cardColor,
                      borderColor: iconColor + '22',
                    },
                  ]}
                >
                  <ThemedText
                    type="defaultSemiBold"
                    style={styles.controlLabel}
                  >
                    سمة الصفحة
                  </ThemedText>
                  <SegmentedControl
                    options={READING_THEME_LABELS}
                    initialSelectedIndex={Math.max(
                      0,
                      READING_THEME_KEYS.indexOf(readingThemeValue),
                    )}
                    activeColor={primaryColor}
                    textColor={primaryColor}
                    onSelectionChange={(idx) =>
                      setReadingThemeValue(READING_THEME_KEYS[idx])
                    }
                  />
                </View>

                <View
                  style={[
                    styles.controlCard,
                    {
                      backgroundColor: cardColor,
                      borderColor: iconColor + '22',
                    },
                  ]}
                >
                  <ThemedText
                    type="defaultSemiBold"
                    style={styles.controlLabel}
                  >
                    طريقة التصفح
                  </ThemedText>
                  <SegmentedControl
                    options={READING_MODE_OPTIONS}
                    initialSelectedIndex={getReadingModeIndex(readingModeValue)}
                    activeColor={primaryColor}
                    textColor={primaryColor}
                    onSelectionChange={(idx) =>
                      setReadingModeValue(getReadingModeByIndex(idx))
                    }
                  />
                </View>
              </View>
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContainer}>
            <ThemedText type="subtitle" style={styles.stepHeading}>
              القارئ، العمل دون اتصال، والورد اليومي
            </ThemedText>
            <ThemedText style={[styles.stepLead, { color: iconColor }]}>
              اختر قارئ التلاوة المفضل وطريقة بدء استخدام البيانات.
            </ThemedText>

            {/* Reciter Quick-Pick */}
            <View
              style={[
                styles.controlCard,
                {
                  backgroundColor: cardColor,
                  borderColor: iconColor + '22',
                },
              ]}
            >
              <View style={styles.cardHeaderRow}>
                <HeadphonesIcon size={20} color={primaryColor} />
                <ThemedText type="defaultSemiBold" style={styles.controlLabel}>
                  قارئ التلاوة الافتراضي (إتقان)
                </ThemedText>
              </View>
              <View style={styles.reciterChips}>
                {FALLBACK_ITQAN_RECITATIONS.map((rec) => {
                  const selected = rec.id === recitationId;
                  return (
                    <Pressable
                      key={rec.id}
                      onPress={() => setRecitationId(rec.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      style={[
                        styles.reciterChip,
                        {
                          borderColor: selected
                            ? primaryColor
                            : iconColor + '44',
                          backgroundColor: selected
                            ? primaryColor + '18'
                            : 'transparent',
                        },
                      ]}
                    >
                      {selected ? (
                        <CheckCircleIcon
                          size={16}
                          weight="fill"
                          color={primaryColor}
                        />
                      ) : null}
                      <ThemedText
                        style={[
                          styles.reciterChipLabel,
                          { color: selected ? primaryColor : textColor },
                        ]}
                      >
                        {rec.reciterName}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Offline Strategy Choice */}
            <View style={styles.offlineOptions}>
              <Pressable
                onPress={() => setOfflineChoice('online')}
                accessibilityRole="radio"
                accessibilityState={{ selected: offlineChoice === 'online' }}
                style={[
                  styles.choiceCard,
                  {
                    backgroundColor: cardColor,
                    borderColor:
                      offlineChoice === 'online'
                        ? primaryColor
                        : iconColor + '28',
                    borderWidth: offlineChoice === 'online' ? 2 : 1,
                  },
                ]}
              >
                <WifiHighIcon size={22} color={primaryColor} />
                <View style={styles.featureTextCol}>
                  <ThemedText
                    type="defaultSemiBold"
                    style={styles.featureTitle}
                  >
                    القراءة عبر الإنترنت الآن (0 MB)
                  </ThemedText>
                  <ThemedText
                    style={[styles.featureSubtitle, { color: iconColor }]}
                  >
                    ابدأ فورًا دون انتظار، مع حفظ تلقائي للصفحات والتفاسير أثناء
                    التصفح.
                  </ThemedText>
                </View>
              </Pressable>

              <Pressable
                onPress={() => setOfflineChoice('download')}
                accessibilityRole="radio"
                accessibilityState={{ selected: offlineChoice === 'download' }}
                style={[
                  styles.choiceCard,
                  {
                    backgroundColor: cardColor,
                    borderColor:
                      offlineChoice === 'download'
                        ? primaryColor
                        : iconColor + '28',
                    borderWidth: offlineChoice === 'download' ? 2 : 1,
                  },
                ]}
              >
                <DownloadSimpleIcon size={22} color={primaryColor} />
                <View style={styles.featureTextCol}>
                  <ThemedText
                    type="defaultSemiBold"
                    style={styles.featureTitle}
                  >
                    تنزيل للاستخدام دون اتصال
                  </ThemedText>
                  <ThemedText
                    style={[styles.featureSubtitle, { color: iconColor }]}
                  >
                    افتح مدير التنزيلات لتحميل الرواية المختارة والتفاسير
                    المضغوطة.
                  </ThemedText>
                </View>
              </Pressable>
            </View>

            {/* Daily Wird Reminder Opt-in */}
            {Platform.OS !== 'web' ? (
              <View
                style={[
                  styles.wirdRow,
                  {
                    backgroundColor: cardColor,
                    borderColor: iconColor + '22',
                  },
                ]}
              >
                <View style={styles.wirdLabelWrap}>
                  <BellIcon size={20} color={primaryColor} />
                  <View style={styles.featureTextCol}>
                    <ThemedText
                      type="defaultSemiBold"
                      style={styles.featureTitle}
                    >
                      تذكير الورد اليومي (8:00 م)
                    </ThemedText>
                    <ThemedText
                      style={[styles.featureSubtitle, { color: iconColor }]}
                    >
                      تنبيه لطيف للمحافظة على وردك اليومي.
                    </ThemedText>
                  </View>
                </View>
                <NativeSwitch
                  value={wirdEnabled}
                  onValueChange={setWirdEnabled}
                  seedColor={primaryColor}
                  accessibilityLabel="تفعيل تذكير الورد اليومي"
                />
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>

      {/* Bottom Footer Actions (Font-Scale Safe) */}
      <View style={styles.footer}>
        {step > 0 ? (
          <ThemedButton
            variant="outlined-primary"
            style={styles.navBtnSecondary}
            onPress={() => setStep((s) => Math.max(0, s - 1))}
            accessibilityLabel="السابق"
          >
            <CaretRightIcon size={18} color={primaryColor} />
            {'السابق'}
          </ThemedButton>
        ) : null}

        <ThemedButton
          variant="primary"
          style={styles.navBtnPrimary}
          onPress={() => {
            if (step < TOTAL_STEPS - 1) {
              setStep((s) => s + 1);
            } else {
              void completeOnboarding(offlineChoice === 'download');
            }
          }}
          accessibilityLabel={
            step === 0
              ? 'ابدأ الإعداد'
              : step < TOTAL_STEPS - 1
                ? 'التالي'
                : 'ابدأ القراءة'
          }
        >
          {step === 0
            ? 'ابدأ الإعداد'
            : step < TOTAL_STEPS - 1
              ? 'التالي'
              : offlineChoice === 'download'
                ? 'متابعة للتنزيلات'
                : 'ابدأ القراءة الآن'}
          {step < TOTAL_STEPS - 1 ? (
            <CaretLeftIcon size={18} color="#ffffff" />
          ) : (
            <BookOpenIcon size={18} color="#ffffff" />
          )}
        </ThemedButton>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  stepPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepPill: {
    height: 8,
    borderRadius: 4,
  },
  skipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  skipText: {
    fontSize: 15,
    fontFamily: 'Tajawal_700Bold',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  stepContainer: {
    gap: 16,
  },
  heroCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  heroBadgeText: {
    fontSize: 13,
    fontFamily: 'Tajawal_700Bold',
  },
  bismillah: {
    fontSize: 28,
    lineHeight: 44,
    fontFamily: 'Amiri_400Regular',
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    fontFamily: 'Tajawal_400Regular',
  },
  featuresGrid: {
    gap: 12,
  },
  featuresWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  featureCardWide: {
    width: '48.5%',
  },
  featureIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTextCol: {
    flex: 1,
    gap: 2,
  },
  featureTitle: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'left',
  },
  featureSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'left',
    fontFamily: 'Tajawal_400Regular',
  },
  stepHeading: {
    fontSize: 22,
    lineHeight: 30,
    fontFamily: 'Tajawal_700Bold',
    textAlign: 'left',
  },
  stepLead: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'left',
    fontFamily: 'Tajawal_400Regular',
  },
  splitLayout: {
    gap: 16,
  },
  splitWide: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  previewCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 18,
    gap: 14,
    justifyContent: 'center',
  },
  previewWide: {
    flex: 1,
  },
  previewMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  previewPill: {
    fontSize: 12,
    fontFamily: 'Tajawal_700Bold',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  previewAyah: {
    fontSize: 23,
    lineHeight: 42,
    fontFamily: 'Amiri_400Regular',
    textAlign: 'center',
  },
  controlsStack: {
    gap: 12,
  },
  controlsWide: {
    flex: 1.2,
  },
  controlCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  controlLabel: {
    fontSize: 15,
    textAlign: 'left',
  },
  reciterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  reciterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  reciterChipLabel: {
    fontSize: 14,
    fontFamily: 'Tajawal_700Bold',
  },
  offlineOptions: {
    gap: 12,
  },
  choiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    padding: 16,
  },
  wirdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  wirdLabelWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  navBtnSecondary: {
    flex: 1,
    width: 'auto',
  },
  navBtnPrimary: {
    flex: 2,
    width: 'auto',
  },
});
