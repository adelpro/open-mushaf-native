import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
  cancelAnimation,
  Easing,
  interpolateColor,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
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
  applyOnboardingEdgeResistance,
  getOnboardingMetrics,
  getOnboardingSwipeAction,
  ONBOARDING_SIDE_PADDING,
} from '@/utils/onboardingLayout';
import { triggerSelectionHaptic } from '@/utils/triggerHaptic';

type OnboardingStep = 0 | 1 | 2 | 3;

interface OnboardingSlide {
  id: 'discover' | 'riwayat' | 'curated' | 'delivered';
  eyebrow: string;
  line1Before: string;
  line1Accent: string;
  line1After: string;
  line2: string;
  description: string;
  portraitImage: number;
  portraitAspectRatio: number;
  wideImage?: number;
  wideImageAlt?: string;
  wideImageFit?: 'cover' | 'contain';
  wideImageBackground?: 'media' | 'screen';
  widePair?: {
    images: readonly [number, number];
    alts: readonly [string, string];
  };
  secondaryImage?: number;
  imageAlt: string;
  secondaryAlt?: string;
}

const AL_ARAF_WIDE_PAIR = {
  images: [
    require('@/assets/images/onboarding/alaraf-page-1.png'),
    require('@/assets/images/onboarding/alaraf-page-2.png'),
  ] as const,
  alts: [
    'صفحة 1 من سورة الأعراف مع زخرفة السورة',
    'صفحة 2 من سورة الأعراف بدون زخرفة',
  ] as const,
};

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
    id: 'riwayat',
    eyebrow: 'روايات',
    line1Before: '',
    line1Accent: 'روايات',
    line1After: ' متعددة',
    line2: 'في مكان واحد',
    description:
      'تنقّل بين 9 نسخ من الروايات (حفص، ورش، قالون، الدوري، السوسي، شعبة، البزي)، وبدّل الرواية متى شئت.',
    portraitImage: require('@/assets/images/onboarding/riwaya-selection.png'),
    portraitAspectRatio: 0.45,
    secondaryImage: require('@/assets/images/onboarding/discover-back.png'),
    imageAlt: 'قائمة اختيار الرواية بين الروايات المتاحة',
    secondaryAlt: 'صفحة المصحف برواية حفص',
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
    widePair: AL_ARAF_WIDE_PAIR,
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
    wideImage: require('@/assets/images/onboarding/split-tafseer-wide.png'),
    wideImageAlt:
      'صفحة من سورة الأنعام مع تفسير معلومات السورة في العرض المزدوج',
    wideImageFit: 'contain',
    wideImageBackground: 'screen',
    imageAlt: 'العودة إلى موضع القراءة على شاشة قابلة للطي',
  },
];

const LAST_STEP = (SLIDES.length - 1) as OnboardingStep;
const SLIDE_TRAVEL_MARGIN = 24;
const TACTILE_SPRING = { damping: 18, stiffness: 260, mass: 0.6 };
const SWIPE_RETURN_SPRING = { damping: 20, stiffness: 180, mass: 0.8 };

interface OnboardingDotProps {
  active: boolean;
  index: number;
  total: number;
  label: string;
  inkColor: string;
  inactiveColor: string;
  reduceMotion: boolean;
  onPress: () => void;
}

/**
 * Tappable pagination dot with a smooth width and colour transition.
 * Adapted from Open UI Shots 2015 (Pool intro carousel): the active dot
 * stretches while its neighbours settle back, without overshoot under
 * reduced motion.
 */
function OnboardingDot({
  active,
  index,
  total,
  label,
  inkColor,
  inactiveColor,
  reduceMotion,
  onPress,
}: OnboardingDotProps) {
  const progress = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    progress.set(
      withTiming(active ? 1 : 0, {
        duration: reduceMotion ? 0 : 220,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [active, progress, reduceMotion]);

  const dotStyle = useAnimatedStyle(() => ({
    width: 8 + progress.value * 20,
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [inactiveColor, inkColor],
    ),
  }));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`الشريحة ${index + 1} من ${total}: ${label}`}
      accessibilityState={{ selected: active }}
      hitSlop={6}
      style={styles.dotTarget}
    >
      <Animated.View style={[styles.dot, dotStyle]} />
    </Pressable>
  );
}

export function TutorialGuide() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion() ?? false;
  const colorScheme = useAppColorScheme();
  const palette =
    ONBOARDING_PALETTES[colorScheme === 'dark' ? 'dark' : 'light'];
  const metrics = getOnboardingMetrics(width);
  const isWide = metrics.layout === 'wide';
  const footerHeight = 10 + 56 + Math.max(insets.bottom, isWide ? 20 : 22);
  const topPadding = insets.top + 48;
  const stackedCopyBudget = width < 360 ? 284 : 300;
  const availableStackedHeroHeight = Math.max(
    180,
    height - topPadding - footerHeight - stackedCopyBudget - 24,
  );
  const stackedStageHeight = Math.min(
    metrics.stageHeight,
    availableStackedHeroHeight,
  );

  const [step, setStep] = useState<OnboardingStep>(0);
  const slide = SLIDES[step];
  const translateX = useSharedValue(0);
  const ctaScale = useSharedValue(1);
  const stepRef = useRef<OnboardingStep>(0);
  const transitionRef = useRef(false);
  const activeTargetRef = useRef<OnboardingStep | null>(null);
  const pendingStepRef = useRef<OnboardingStep | null>(null);
  const goToStepRef = useRef<(nextStep: number) => void>(() => {});
  const mountedRef = useRef(true);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const slideDistance = width + SLIDE_TRAVEL_MARGIN;
  const outDuration = isWide ? 240 : 200;
  const inDuration = isWide ? 280 : 240;

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cancelAnimation(translateX);
      cancelAnimation(ctaScale);
    };
  }, [ctaScale, translateX]);

  const setFinishedTutorial = useSetAtom(finishedTutorial);
  const setFirstLaunchSeen = useSetAtom(firstLaunchSeenDownloads);
  const setCurrentVersionValue = useSetAtom(currentAppVersion);

  const completeOnboarding = useCallback(() => {
    setFinishedTutorial(true);
    setFirstLaunchSeen(true);
    setCurrentVersionValue(getAppVersion());

    router.replace('/');
  }, [router, setCurrentVersionValue, setFinishedTutorial, setFirstLaunchSeen]);

  const finishInAnimation = useCallback(() => {
    if (!mountedRef.current) return;
    transitionRef.current = false;
    activeTargetRef.current = null;
    const queued = pendingStepRef.current;
    pendingStepRef.current = null;
    if (queued !== null && queued !== stepRef.current) {
      goToStepRef.current(queued);
    }
  }, []);

  const finishOutCancelled = useCallback(() => {
    transitionRef.current = false;
    activeTargetRef.current = null;
    pendingStepRef.current = null;
    if (!mountedRef.current) return;
    translateX.set(0);
  }, [translateX]);

  const swapAndAnimateIn = useCallback(
    (target: OnboardingStep, dir: 1 | -1) => {
      if (!mountedRef.current) return;
      stepRef.current = target;
      setStep(target);
      translateX.set(dir * slideDistance);
      translateX.set(
        withTiming(
          0,
          { duration: inDuration, easing: Easing.out(Easing.cubic) },
          (finished) => {
            if (finished) runOnJS(finishInAnimation)();
          },
        ),
      );
    },
    [finishInAnimation, inDuration, slideDistance, translateX],
  );

  const animateOutTo = useCallback(
    (target: OnboardingStep, dir: 1 | -1) => {
      transitionRef.current = true;
      activeTargetRef.current = target;
      triggerSelectionHaptic();
      translateX.set(
        withTiming(
          -dir * slideDistance,
          { duration: outDuration, easing: Easing.in(Easing.cubic) },
          (finished) => {
            if (!finished) {
              runOnJS(finishOutCancelled)();
              return;
            }
            runOnJS(swapAndAnimateIn)(target, dir);
          },
        ),
      );
    },
    [
      finishOutCancelled,
      outDuration,
      slideDistance,
      swapAndAnimateIn,
      translateX,
    ],
  );

  const goToStep = useCallback(
    (nextStep: number) => {
      if (nextStep < 0 || nextStep > LAST_STEP) return;
      const target = nextStep as OnboardingStep;
      const current = stepRef.current;

      if (reduceMotion) {
        if (transitionRef.current) return;
        if (target === current) return;
        triggerSelectionHaptic();
        stepRef.current = target;
        setStep(target);
        translateX.set(0);
        return;
      }

      if (transitionRef.current) {
        if (target !== activeTargetRef.current) {
          pendingStepRef.current = target;
        }
        return;
      }

      if (target === current) return;
      animateOutTo(target, target > current ? 1 : -1);
    },
    [animateOutTo, reduceMotion, translateX],
  );

  useEffect(() => {
    goToStepRef.current = goToStep;
  }, [goToStep]);

  const handleNext = useCallback(() => {
    if (stepRef.current === LAST_STEP) {
      if (!transitionRef.current) completeOnboarding();
      return;
    }

    if (transitionRef.current) {
      const base = activeTargetRef.current ?? stepRef.current;
      const next = Math.min(LAST_STEP, base + 1) as OnboardingStep;
      if (next !== activeTargetRef.current) {
        pendingStepRef.current = next;
      }
      return;
    }

    goToStep(stepRef.current + 1);
  }, [completeOnboarding, goToStep]);

  const handlePrevious = useCallback(() => {
    if (stepRef.current > 0) {
      goToStep(stepRef.current - 1);
    }
  }, [goToStep]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          !transitionRef.current &&
          Math.abs(gesture.dx) > 10 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
        onPanResponderMove: (_, gesture) => {
          if (transitionRef.current || reduceMotion) return;
          translateX.set(
            applyOnboardingEdgeResistance(
              gesture.dx,
              stepRef.current,
              LAST_STEP,
            ),
          );
        },
        onPanResponderRelease: (_, gesture) => {
          if (transitionRef.current) return;
          const action = getOnboardingSwipeAction(
            gesture.dx,
            gesture.vx,
            width,
            stepRef.current,
            LAST_STEP,
          );
          if (action === 'next') {
            goToStep(stepRef.current + 1);
            return;
          }
          if (action === 'previous') {
            goToStep(stepRef.current - 1);
            return;
          }
          if (reduceMotion) {
            translateX.set(0);
          } else {
            translateX.set(withSpring(0, SWIPE_RETURN_SPRING));
          }
        },
        onPanResponderTerminate: () => {
          if (transitionRef.current) return;
          if (reduceMotion) {
            translateX.set(0);
          } else {
            translateX.set(withSpring(0, SWIPE_RETURN_SPRING));
          }
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [goToStep, reduceMotion, translateX, width],
  );

  const slideAnimatedStyle = useAnimatedStyle(() => ({
    opacity:
      1 - Math.min(Math.abs(translateX.value) / Math.max(width, 1), 1) * 0.72,
    transform: [{ translateX: translateX.value }],
  }));

  const ctaAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ctaScale.value }],
  }));

  const handleCtaPressIn = () => {
    ctaScale.set(reduceMotion ? 1 : withTiming(0.97, { duration: 80 }));
  };

  const handleCtaPressOut = () => {
    ctaScale.set(reduceMotion ? 1 : withSpring(1, TACTILE_SPRING));
  };

  const handleAccessibilityAction = (event: {
    nativeEvent: { actionName: string };
  }) => {
    if (event.nativeEvent.actionName === 'increment') {
      handleNext();
    } else if (event.nativeEvent.actionName === 'decrement') {
      handlePrevious();
    }
  };

  const headlineSize = isWide
    ? width >= 1280
      ? 44
      : 40
    : width < 360
      ? 30
      : 36;
  const headlineLineHeight = Math.round(headlineSize * 1.48);
  const headlineLine2Size = Math.round(headlineSize * 0.82);
  const headlineLine2LineHeight = Math.round(headlineLine2Size * 1.48);

  const mediaShadow = {
    shadowColor: palette.shadow,
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  };

  const renderStackedHero = () => {
    if (slide.id === 'discover' && slide.secondaryImage) {
      const stageScale =
        metrics.stageHeight > 0
          ? Math.min(1, stackedStageHeight / metrics.stageHeight)
          : 1;
      const effectiveStageWidth = metrics.stageWidth * stageScale;
      const backHeight = effectiveStageWidth * 0.96;
      const backWidth = backHeight * slide.portraitAspectRatio;
      const frontHeight = effectiveStageWidth * 0.8;
      const frontWidth = frontHeight * slide.portraitAspectRatio;
      const stageOffsetX = (metrics.stageWidth - effectiveStageWidth) / 2;
      const backLeft = stageOffsetX + effectiveStageWidth * 0.023;
      const frontLeft = backLeft + backWidth - effectiveStageWidth * 0.085;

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
                borderRadius: 10,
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
                borderRadius: 10,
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

    const baseImageHeight = Math.min(
      metrics.singleImageWidth / 0.6,
      availableStackedHeroHeight,
    );
    const imageHeight = Math.min(
      availableStackedHeroHeight,
      baseImageHeight * (slide.id === 'delivered' ? 1.04 : 1),
    );
    const imageWidth = Math.min(
      metrics.stageWidth,
      imageHeight * slide.portraitAspectRatio,
    );

    return (
      <View
        style={[
          styles.imageCard,
          mediaShadow,
          {
            width: imageWidth,
            height: imageHeight,
            borderRadius: 10,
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
      borderRadius: 10,
      marginLeft: 10,
      borderColor: palette.cardBorder,
      backgroundColor: palette.mediaBackground,
    };

    if (slide.widePair) {
      return (
        <View
          style={[
            styles.wideMediaPanel,
            styles.widePagePairPanel,
            mediaShadow,
            panelStyle,
          ]}
        >
          {slide.widePair.images.map((image, index) => (
            <View
              key={slide.widePair?.alts[index] ?? index}
              style={[
                styles.widePageCard,
                mediaShadow,
                {
                  borderColor: palette.cardBorder,
                  backgroundColor: palette.screenBackground,
                },
              ]}
            >
              <Image
                source={image}
                style={styles.fill}
                contentFit="cover"
                contentPosition="center"
                transition={0}
                alt={slide.widePair?.alts[index]}
                accessibilityLabel={slide.widePair?.alts[index]}
              />
            </View>
          ))}
        </View>
      );
    }

    if (slide.secondaryImage) {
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
                borderRadius: 10,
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
                borderRadius: 10,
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

    const wideImageAlt = slide.wideImageAlt ?? slide.imageAlt;
    const wideImageBackground =
      slide.wideImageBackground === 'screen'
        ? palette.screenBackground
        : palette.mediaBackground;

    return (
      <View
        style={[
          styles.wideMediaPanel,
          mediaShadow,
          panelStyle,
          { backgroundColor: wideImageBackground },
        ]}
      >
        <Image
          source={slide.wideImage ?? slide.portraitImage}
          style={styles.fill}
          contentFit={slide.wideImageFit ?? 'cover'}
          contentPosition="center"
          transition={0}
          alt={wideImageAlt}
          accessibilityLabel={wideImageAlt}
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
        ref={scrollRef}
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
        accessibilityActions={[
          { name: 'increment', label: 'الشريحة التالية' },
          { name: 'decrement', label: 'الشريحة السابقة' },
        ]}
        onAccessibilityAction={handleAccessibilityAction}
        {...panResponder.panHandlers}
      >
        <Animated.View style={[styles.slide, slideAnimatedStyle]}>
          {isWide ? renderWideHero() : renderStackedHero()}

          <View
            style={[styles.copy, isWide ? styles.copyWide : styles.copyStacked]}
          >
            <Text style={[styles.eyebrow, { color: palette.muted }]}>
              {slide.eyebrow}
            </Text>

            <Text
              accessibilityRole="header"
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
                    fontSize: headlineLine2Size,
                    lineHeight: headlineLine2LineHeight,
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
            backgroundColor: palette.background,
            paddingBottom: Math.max(insets.bottom, isWide ? 20 : 22),
            paddingLeft: (isWide ? 24 : 20) + insets.left,
            paddingRight: (isWide ? 24 : 20) + insets.right,
          },
        ]}
      >
        <View style={styles.dots}>
          {SLIDES.map((item, index) => (
            <OnboardingDot
              key={item.id}
              active={index === step}
              index={index}
              total={SLIDES.length}
              label={item.eyebrow}
              inkColor={palette.ink}
              inactiveColor={palette.dotInactive}
              reduceMotion={reduceMotion}
              onPress={() => goToStep(index)}
            />
          ))}
        </View>

        <Animated.View style={ctaAnimatedStyle}>
          <Pressable
            onPress={handleNext}
            onPressIn={handleCtaPressIn}
            onPressOut={handleCtaPressOut}
            accessibilityRole="button"
            accessibilityLabel={
              step === LAST_STEP ? 'ابدأ القراءة الآن' : 'الشريحة التالية'
            }
            accessibilityHint={
              step === LAST_STEP
                ? 'ابدأ استخدام المصحف'
                : 'انتقل إلى الشريحة التالية'
            }
            style={({ pressed }) => [
              styles.cta,
              {
                backgroundColor: palette.ctaBackground,
                opacity: pressed ? 0.86 : 1,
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
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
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
    lineHeight: 24,
    paddingVertical: 2,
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
    alignSelf: 'center',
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
  widePagePairPanel: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 20,
  },
  widePageCard: {
    height: '94%',
    aspectRatio: 960 / 1148,
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
  },
  copy: {
    width: '100%',
    alignItems: 'flex-end',
  },
  copyStacked: {
    marginTop: 18,
  },
  copyWide: {
    marginTop: 30,
    paddingHorizontal: 24,
  },
  eyebrow: {
    fontFamily: 'Tajawal_500Medium',
    fontSize: 13,
    lineHeight: 24,
    paddingVertical: 2,
    writingDirection: 'rtl',
  },
  headline: {
    marginTop: 6,
    paddingVertical: 4,
    fontFamily: 'Amiri_700Bold',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  headlineLine2: {
    fontFamily: 'Tajawal_700Bold',
    writingDirection: 'rtl',
  },
  body: {
    marginTop: 10,
    paddingVertical: 4,
    fontFamily: 'Tajawal_400Regular',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  bodyStacked: {
    maxWidth: 380,
    fontSize: 16,
    lineHeight: 28,
  },
  bodyWide: {
    maxWidth: 520,
    fontSize: 18,
    lineHeight: 32,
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
    height: 8,
    borderRadius: 999,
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
    lineHeight: 26,
    paddingVertical: 2,
    writingDirection: 'rtl',
  },
});
