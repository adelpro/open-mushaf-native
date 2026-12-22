import React, { useCallback, useMemo, useState } from 'react';
import {
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSetAtom } from 'jotai/react';
import Animated, {
  FadeIn,
  FadeOut,
  useReducedMotion,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowLeftIcon } from '@/components/icons';
import { ONBOARDING_PALETTES } from '@/constants/onboardingPalette';
import { useAppColorScheme } from '@/hooks';
import {
  currentAppVersion,
  finishedTutorial,
  firstLaunchSeenDownloads,
} from '@/jotai/atoms';
import { getAppVersion } from '@/utils';
import { layoutDirectionStyle } from '@/utils/layoutDirection';
import {
  getOnboardingMetrics,
  ONBOARDING_SIDE_PADDING,
} from '@/utils/onboardingLayout';

type OnboardingStep = 0 | 1 | 2;

interface OnboardingSlide {
  id: 'discover' | 'curated' | 'delivered';
  eyebrow: string;
  line1Before: string;
  line1Accent: string;
  line1After: string;
  line2: string;
  description: string;
  portraitImage: number;
  portraitAspectRatio: number;
  wideImage?: number;
  secondaryImage?: number;
  imageAlt: string;
  secondaryAlt?: string;
}

const SLIDES: readonly OnboardingSlide[] = [
  {
    id: 'discover',
    eyebrow: 'اكتشف',
    line1Before: '',
    line1Accent: 'اقرأ',
    line1After: '',
    line2: 'براحة بال',
    description:
      'مصحف كامل بخطوط أصيلة وروايات متعددة، في تجربة هادئة بلا إعلانات.',
    portraitImage: require('@/assets/images/onboarding/discover-back.png'),
    portraitAspectRatio: 0.46,
    secondaryImage: require('@/assets/images/onboarding/discover-front.png'),
    imageAlt: 'صفحة المصحف بخط عربي أصيل',
    secondaryAlt: 'فهرس السور في التطبيق',
  },
  {
    id: 'curated',
    eyebrow: 'مختار',
    line1Before: '',
    line1Accent: 'اختياراتك',
    line1After: '',
    line2: 'بين يديك',
    description:
      'اختر روايتك ومظهرك وطريقة التصفح، وواصل القراءة من حيث توقفت.',
    portraitImage: require('@/assets/images/onboarding/curated-portrait.png'),
    portraitAspectRatio: 0.46,
    wideImage: require('@/assets/images/onboarding/curated-wide.png'),
    imageAlt: 'قراءة المصحف على شاشة قابلة للطي',
  },
  {
    id: 'delivered',
    eyebrow: 'جاهز',
    line1Before: 'مصحفك ',
    line1Accent: 'يرافقك',
    line1After: '',
    line2: 'دون اتصال',
    description: 'نزّل المصحف والتفاسير واقرأ في أي وقت، حتى بلا إنترنت.',
    portraitImage: require('@/assets/images/onboarding/delivered-portrait.png'),
    portraitAspectRatio: 0.585,
    wideImage: require('@/assets/images/onboarding/delivered-wide.png'),
    imageAlt: 'العودة إلى موضع القراءة على شاشة قابلة للطي',
  },
];

const LAST_STEP: OnboardingStep = 2;

export function TutorialGuide() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const colorScheme = useAppColorScheme();
  const palette =
    ONBOARDING_PALETTES[colorScheme === 'dark' ? 'dark' : 'light'];
  const metrics = getOnboardingMetrics(width);
  const isWide = metrics.layout === 'wide';
  const stackedStageHeight = Math.min(
    metrics.stageHeight,
    Math.max(380, height * 0.55),
  );

  const [step, setStep] = useState<OnboardingStep>(0);
  const slide = SLIDES[step];

  const setFinishedTutorial = useSetAtom(finishedTutorial);
  const setFirstLaunchSeen = useSetAtom(firstLaunchSeenDownloads);
  const setCurrentVersionValue = useSetAtom(currentAppVersion);

  const completeOnboarding = useCallback(() => {
    setFinishedTutorial(true);
    setFirstLaunchSeen(true);
    setCurrentVersionValue(getAppVersion());

    router.replace('/');
  }, [router, setCurrentVersionValue, setFinishedTutorial, setFirstLaunchSeen]);

  const goToStep = useCallback((nextStep: number) => {
    if (nextStep < 0 || nextStep > LAST_STEP) return;
    setStep(nextStep as OnboardingStep);
  }, []);

  const handleNext = useCallback(() => {
    if (step < LAST_STEP) {
      setStep((prev) => (prev + 1) as OnboardingStep);
      return;
    }
    completeOnboarding();
  }, [completeOnboarding, step]);

  const handlePrevious = useCallback(() => {
    if (step > 0) {
      setStep((prev) => (prev - 1) as OnboardingStep);
    }
  }, [step]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 12 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dx < -56) {
            if (step < LAST_STEP) handleNext();
            return;
          }
          if (gesture.dx > 56) {
            handlePrevious();
          }
        },
      }),
    [handleNext, handlePrevious, step],
  );

  const headlineSize = isWide
    ? width >= 1280
      ? 44
      : 40
    : width < 360
      ? 34
      : 40;
  const headlineLineHeight = Math.round(headlineSize * 1.22);

  const mediaShadow = {
    shadowColor: palette.shadow,
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  };

  const renderStackedHero = () => {
    if (slide.id === 'discover' && slide.secondaryImage) {
      const backHeight = metrics.stageWidth * 0.96;
      const backWidth = backHeight * slide.portraitAspectRatio;
      const frontHeight = metrics.stageWidth * 0.8;
      const frontWidth = frontHeight * slide.portraitAspectRatio;
      const backLeft = metrics.stageWidth * 0.023;
      const frontLeft = backLeft + backWidth - metrics.stageWidth * 0.085;

      return (
        <View
          style={{
            width: metrics.stageWidth,
            height: stackedStageHeight,
          }}
        >
          <View
            style={[
              styles.stackedCard,
              mediaShadow,
              {
                left: backLeft,
                top: 0,
                width: backWidth,
                height: backHeight,
                borderRadius: 24,
                borderColor: palette.cardBorder,
                backgroundColor: palette.screenBackground,
              },
            ]}
          >
            <Image
              source={slide.portraitImage}
              style={styles.fill}
              contentFit="contain"
              contentPosition="center"
              transition={0}
              alt={slide.imageAlt}
              accessibilityLabel={slide.imageAlt}
            />
          </View>

          <View
            style={[
              styles.stackedCard,
              mediaShadow,
              {
                left: frontLeft,
                bottom: 0,
                width: frontWidth,
                height: frontHeight,
                borderRadius: 24,
                borderColor: palette.cardBorder,
                backgroundColor: palette.screenBackground,
              },
            ]}
          >
            <Image
              source={slide.secondaryImage}
              style={styles.fill}
              contentFit="contain"
              contentPosition="center"
              transition={0}
              alt={slide.secondaryAlt ?? slide.imageAlt}
              accessibilityLabel={slide.secondaryAlt ?? slide.imageAlt}
            />
          </View>
        </View>
      );
    }

    const reservedHeight = slide.id === 'delivered' ? 344 : 352;
    const maxSingleHeight = Math.max(
      400,
      height - reservedHeight - insets.top - insets.bottom,
    );
    const baseImageHeight = Math.min(
      metrics.singleImageWidth / 0.6,
      maxSingleHeight,
    );
    const imageHeight = Math.min(
      maxSingleHeight,
      baseImageHeight * (slide.id === 'delivered' ? 1.06 : 1),
    );
    const imageWidth = imageHeight * slide.portraitAspectRatio;

    return (
      <View
        style={[
          styles.imageCard,
          mediaShadow,
          {
            width: imageWidth,
            height: imageHeight,
            borderRadius: 26,
            borderColor: palette.cardBorder,
            backgroundColor: palette.screenBackground,
          },
        ]}
      >
        <Image
          source={slide.portraitImage}
          style={styles.fill}
          contentFit="contain"
          contentPosition="center"
          transition={0}
          alt={slide.imageAlt}
          accessibilityLabel={slide.imageAlt}
        />
      </View>
    );
  };

  const renderWideHero = () => {
    const panelStyle = {
      width: metrics.mediaWidth,
      height: metrics.mediaHeight,
      borderRadius: 26,
      marginLeft: 10,
      borderColor: palette.cardBorder,
      backgroundColor: palette.mediaBackground,
    };

    if (slide.id === 'discover' && slide.secondaryImage) {
      return (
        <View
          style={[
            styles.wideMediaPanel,
            mediaShadow,
            panelStyle,
            { padding: 0 },
          ]}
        >
          <View
            style={[
              styles.wideCollageCard,
              mediaShadow,
              {
                left: '38%',
                top: '5%',
                height: '90%',
                aspectRatio: slide.portraitAspectRatio,
                borderRadius: 18,
                borderColor: palette.cardBorder,
                backgroundColor: palette.screenBackground,
              },
            ]}
          >
            <Image
              source={slide.portraitImage}
              style={styles.fill}
              contentFit="contain"
              contentPosition="center"
              transition={0}
              alt={slide.imageAlt}
              accessibilityLabel={slide.imageAlt}
            />
          </View>

          <View
            style={[
              styles.wideCollageCard,
              mediaShadow,
              {
                left: '50%',
                bottom: '5%',
                height: '76%',
                aspectRatio: slide.portraitAspectRatio,
                borderRadius: 18,
                borderColor: palette.cardBorder,
                backgroundColor: palette.screenBackground,
              },
            ]}
          >
            <Image
              source={slide.secondaryImage}
              style={styles.fill}
              contentFit="contain"
              contentPosition="center"
              transition={0}
              alt={slide.secondaryAlt ?? slide.imageAlt}
              accessibilityLabel={slide.secondaryAlt ?? slide.imageAlt}
            />
          </View>
        </View>
      );
    }

    return (
      <View style={[styles.wideMediaPanel, mediaShadow, panelStyle]}>
        <Image
          source={slide.wideImage ?? slide.portraitImage}
          style={styles.fill}
          contentFit="cover"
          contentPosition="center"
          transition={0}
          alt={slide.imageAlt}
          accessibilityLabel={slide.imageAlt}
        />
      </View>
    );
  };

  return (
    <View
      style={[
        styles.root,
        layoutDirectionStyle('ltr'),
        { backgroundColor: palette.background },
      ]}
    >
      {step < LAST_STEP ? (
        <Pressable
          onPress={completeOnboarding}
          accessibilityRole="button"
          accessibilityLabel="تخطي الإعداد"
          hitSlop={8}
          style={({ pressed }) => [
            styles.skipButton,
            {
              top: insets.top + 4,
              left: 16 + insets.left,
              opacity: pressed ? 0.6 : 1,
            },
          ]}
        >
          <Text style={[styles.skipText, { color: palette.muted }]}>تخطي</Text>
        </Pressable>
      ) : null}

      <View
        pointerEvents="none"
        style={[
          styles.brandMark,
          {
            top: insets.top + 58,
            right: (isWide ? 34 : 26) + insets.right,
            borderColor: palette.cardBorder,
            backgroundColor: palette.screenBackground,
          },
        ]}
      >
        <Image
          source={require('@/assets/images/icon.png')}
          style={styles.fill}
          contentFit="contain"
          transition={0}
          alt="شعار المصحف المفتوح"
          accessibilityLabel="شعار المصحف المفتوح"
        />
      </View>

      <Text style={styles.srOnly} accessibilityLiveRegion="polite">
        {`الشريحة ${step + 1} من ${SLIDES.length}: ${slide.eyebrow}`}
      </Text>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 48 },
          isWide
            ? {
                paddingLeft: insets.left,
                paddingRight: insets.right,
              }
            : {
                paddingLeft: ONBOARDING_SIDE_PADDING + insets.left,
                paddingRight: ONBOARDING_SIDE_PADDING + insets.right,
              },
        ]}
        {...panResponder.panHandlers}
      >
        <Animated.View
          key={step}
          entering={reduceMotion ? undefined : FadeIn.duration(260)}
          exiting={reduceMotion ? undefined : FadeOut.duration(160)}
          style={styles.slide}
        >
          {isWide ? renderWideHero() : renderStackedHero()}

          <View
            style={[styles.copy, isWide ? styles.copyWide : styles.copyStacked]}
          >
            <Text style={[styles.eyebrow, { color: palette.muted }]}>
              {slide.eyebrow}
            </Text>

            <Text
              style={[
                styles.headline,
                {
                  color: palette.ink,
                  fontSize: headlineSize,
                  lineHeight: headlineLineHeight,
                },
              ]}
            >
              {slide.line1Before}
              <Text style={{ color: palette.accent }}>{slide.line1Accent}</Text>
              {slide.line1After}
              {'\n'}
              <Text
                style={[
                  styles.headlineLine2,
                  {
                    fontSize: Math.round(headlineSize * 0.82),
                    lineHeight: headlineLineHeight,
                  },
                ]}
              >
                {slide.line2}
              </Text>
            </Text>

            <Text
              style={[
                styles.body,
                isWide ? styles.bodyWide : styles.bodyStacked,
                { color: palette.muted },
              ]}
            >
              {slide.description}
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: Math.max(insets.bottom, isWide ? 20 : 22),
            paddingLeft: (isWide ? 24 : 20) + insets.left,
            paddingRight: (isWide ? 24 : 20) + insets.right,
          },
        ]}
      >
        <View style={styles.dots}>
          {SLIDES.map((item, index) => {
            const active = index === step;
            return (
              <Pressable
                key={item.id}
                onPress={() => goToStep(index)}
                accessibilityRole="button"
                accessibilityLabel={`الشريحة ${index + 1} من ${SLIDES.length}: ${item.eyebrow}`}
                accessibilityState={{ selected: active }}
                hitSlop={6}
                style={styles.dotTarget}
              >
                <View
                  style={[
                    styles.dot,
                    active ? styles.dotActive : styles.dotInactive,
                    {
                      backgroundColor: active
                        ? palette.ink
                        : palette.dotInactive,
                    },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={handleNext}
          accessibilityRole="button"
          accessibilityLabel={
            step === LAST_STEP ? 'ابدأ القراءة الآن' : 'الشريحة التالية'
          }
          style={({ pressed }) => [
            styles.cta,
            {
              backgroundColor: palette.ctaBackground,
              opacity: pressed ? 0.86 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
        >
          <Text
            numberOfLines={1}
            style={[styles.ctaText, { color: palette.ctaText }]}
          >
            {step === LAST_STEP ? 'ابدأ القراءة' : 'التالي'}
          </Text>
          <ArrowLeftIcon size={19} color={palette.ctaText} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 12,
  },
  slide: {
    width: '100%',
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  skipButton: {
    position: 'absolute',
    zIndex: 5,
    minHeight: 44,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    fontFamily: 'Tajawal_500Medium',
    fontSize: 15,
    lineHeight: 20,
    includeFontPadding: false,
    writingDirection: 'rtl',
  },
  brandMark: {
    position: 'absolute',
    zIndex: 5,
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
  },
  srOnly: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0,
  },
  stackedCard: {
    position: 'absolute',
    overflow: 'hidden',
    borderWidth: 1,
  },
  imageCard: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  wideMediaPanel: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderWidth: 1,
  },
  wideCollageCard: {
    position: 'absolute',
    overflow: 'hidden',
    borderWidth: 1,
  },
  copy: {
    width: '100%',
    alignItems: 'flex-end',
  },
  copyStacked: {
    marginTop: 24,
  },
  copyWide: {
    marginTop: 30,
    paddingHorizontal: 24,
  },
  eyebrow: {
    fontFamily: 'Tajawal_500Medium',
    fontSize: 13,
    lineHeight: 20,
    includeFontPadding: false,
    writingDirection: 'rtl',
  },
  headline: {
    marginTop: 10,
    fontFamily: 'Amiri_700Bold',
    textAlign: 'right',
    writingDirection: 'rtl',
    includeFontPadding: false,
  },
  headlineLine2: {
    fontFamily: 'Tajawal_700Bold',
    writingDirection: 'rtl',
  },
  body: {
    marginTop: 12,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  bodyStacked: {
    maxWidth: 380,
    fontSize: 17,
    lineHeight: 26,
  },
  bodyWide: {
    maxWidth: 520,
    fontSize: 18,
    lineHeight: 30,
  },
  footer: {
    width: '100%',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
  },
  dots: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 2,
  },
  dotTarget: {
    width: 28,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    borderRadius: 999,
  },
  dotActive: {
    width: 28,
    height: 8,
  },
  dotInactive: {
    width: 8,
    height: 8,
  },
  cta: {
    minHeight: 56,
    paddingHorizontal: 24,
    borderRadius: 16,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  ctaText: {
    fontFamily: 'Tajawal_500Medium',
    fontSize: 16,
    lineHeight: 22,
    includeFontPadding: false,
    writingDirection: 'rtl',
  },
});
