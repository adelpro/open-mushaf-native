import { useCallback, useMemo, useRef } from 'react';

import { usePanGesture } from 'react-native-gesture-handler';
import { useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { getPanThreshold, PAN_GESTURE_CONFIG } from '@/constants';

import { useOrientation } from './useOrientation';

/**
 * Hook to configure and manage a native RNGH v3 pan gesture for navigating
 * between Mushaf pages. Supports both distance drags and fast horizontal
 * flicks, with smooth UI-thread translation feedback and spring reset.
 */
export const usePanGestureHandler = (
  onPageChange: (delta: number) => void,
  sensitivityMultiplier: number = 1.0,
) => {
  const translateX = useSharedValue(0);
  const { isLandscape, width } = useOrientation();
  const onPageChangeRef = useRef(onPageChange);
  onPageChangeRef.current = onPageChange;

  const triggerPageChange = useCallback((delta: number) => {
    onPageChangeRef.current(delta);
  }, []);

  // Computed on the JS thread and captured as a plain number so the worklet
  // below never invokes a JS helper on the UI thread.
  const baseThreshold = getPanThreshold(width, isLandscape);
  const safeSensitivity =
    Number.isFinite(sensitivityMultiplier) && sensitivityMultiplier > 0
      ? sensitivityMultiplier
      : 1.0;

  const panConfig = useMemo(
    () => ({
      activeOffsetX: PAN_GESTURE_CONFIG.ACTIVATION_OFFSET_X,
      failOffsetY: PAN_GESTURE_CONFIG.FAIL_OFFSET_Y,
      onUpdate: (e: { translationX: number }) => {
        'worklet';
        translateX.value = Math.max(
          -PAN_GESTURE_CONFIG.MAX_TRANSLATION_X,
          Math.min(PAN_GESTURE_CONFIG.MAX_TRANSLATION_X, e.translationX),
        );
      },
      onDeactivate: (e: {
        canceled: boolean;
        translationX: number;
        velocityX: number;
      }) => {
        'worklet';
        const threshold = baseThreshold / safeSensitivity;
        const absX = Math.abs(e.translationX);
        const isDistanceSwipe = absX > threshold;
        const isFlickSwipe =
          Math.abs(e.velocityX) >= PAN_GESTURE_CONFIG.FLICK_VELOCITY_X &&
          absX >= PAN_GESTURE_CONFIG.FLICK_MIN_DISTANCE_X;

        if (!e.canceled && (isDistanceSwipe || isFlickSwipe)) {
          const delta = e.translationX > 0 ? 1 : -1;
          scheduleOnRN(triggerPageChange, delta);
        }

        translateX.value = withSpring(0, {
          damping: PAN_GESTURE_CONFIG.SPRING_DAMPING,
          stiffness: PAN_GESTURE_CONFIG.SPRING_STIFFNESS,
        });
      },
      onFinalize: () => {
        'worklet';
        if (translateX.value !== 0) {
          translateX.value = withSpring(0, {
            damping: PAN_GESTURE_CONFIG.SPRING_DAMPING,
            stiffness: PAN_GESTURE_CONFIG.SPRING_STIFFNESS,
          });
        }
      },
    }),
    [baseThreshold, safeSensitivity, translateX, triggerPageChange],
  );

  const panGestureHandler = usePanGesture(panConfig);

  return { translateX, panGestureHandler };
};
