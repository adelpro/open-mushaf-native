import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { DeviceMotion, DeviceMotionOrientation } from 'expo-sensors';

import { useAppColorScheme } from '@/hooks';

const DOT_SIZE = 6;
const DOT_SPACING = 56;
const DOT_EDGE_OFFSET = 14;
const MAX_OFFSET = 24;
const MOTION_SCALE = 14;
const LOW_PASS_ALPHA = 0.22;
const UPDATE_INTERVAL_MS = 50;

interface ScreenAcceleration {
  x: number;
  y: number;
}

interface MotionSubscription {
  remove(): void;
}

function isAborted(signal: AbortSignal) {
  return signal.aborted;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function toScreenAcceleration(
  x: number,
  y: number,
  orientation: DeviceMotionOrientation,
): ScreenAcceleration {
  switch (orientation) {
    case DeviceMotionOrientation.RightLandscape:
      return { x: y, y: x };

    case DeviceMotionOrientation.LeftLandscape:
      return { x: -y, y: -x };

    case DeviceMotionOrientation.UpsideDown:
      return { x: -x, y };

    case DeviceMotionOrientation.Portrait:
    default:
      return { x, y: -y };
  }
}

export function PassengerMotionCuesOverlay() {
  const { height } = useWindowDimensions();
  const colorScheme = useAppColorScheme();

  const offset = useRef(new Animated.ValueXY()).current;

  const filteredAcceleration = useRef<ScreenAcceleration>({
    x: 0,
    y: 0,
  });

  const [isAvailable, setIsAvailable] = useState(false);

  const verticalDots = useMemo(
    () =>
      Array.from(
        { length: Math.ceil(height / DOT_SPACING) },
        (_, index) => index * DOT_SPACING + DOT_SPACING / 2,
      ),
    [height],
  );

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const controller = new AbortController();
    let subscription: MotionSubscription | undefined;

    const start = async () => {
      try {
        const available = await DeviceMotion.isAvailableAsync();

        if (!available || isAborted(controller.signal)) return;

        const currentPermission = await DeviceMotion.getPermissionsAsync();

        const permission = currentPermission.granted
          ? currentPermission
          : await DeviceMotion.requestPermissionsAsync();

        if (!permission.granted || isAborted(controller.signal)) return;

        DeviceMotion.setUpdateInterval(UPDATE_INTERVAL_MS);
        setIsAvailable(true);

        subscription = DeviceMotion.addListener(
          ({ acceleration, orientation }) => {
            if (!acceleration) return;

            const screenAcceleration = toScreenAcceleration(
              acceleration.x,
              acceleration.y,
              orientation,
            );

            const previous = filteredAcceleration.current;

            const filtered = {
              x:
                previous.x +
                LOW_PASS_ALPHA * (screenAcceleration.x - previous.x),
              y:
                previous.y +
                LOW_PASS_ALPHA * (screenAcceleration.y - previous.y),
            };

            filteredAcceleration.current = filtered;

            const target = {
              x: clamp(-filtered.x * MOTION_SCALE, -MAX_OFFSET, MAX_OFFSET),
              y: clamp(-filtered.y * MOTION_SCALE, -MAX_OFFSET, MAX_OFFSET),
            };

            Animated.spring(offset, {
              toValue: target,
              damping: 18,
              stiffness: 120,
              mass: 0.8,
              useNativeDriver: true,
            }).start();
          },
        );
      } catch {
        if (!isAborted(controller.signal)) {
          setIsAvailable(false);
        }
      }
    };

    void start();

    return () => {
      controller.abort();
      subscription?.remove();

      offset.stopAnimation();

      filteredAcceleration.current = {
        x: 0,
        y: 0,
      };

      offset.setValue({
        x: 0,
        y: 0,
      });
    };
  }, [offset]);

  if (!isAvailable) return null;

  const dotColor = colorScheme === 'dark' ? '#ffffff' : '#111111';

  return (
    <Animated.View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.overlay,
        {
          transform: offset.getTranslateTransform(),
        },
      ]}
    >
      {verticalDots.map((top) => (
        <View
          key={`left-${top}`}
          style={[
            styles.dot,
            {
              top,
              left: DOT_EDGE_OFFSET,
              backgroundColor: dotColor,
            },
          ]}
        />
      ))}

      {verticalDots.map((top) => (
        <View
          key={`right-${top}`}
          style={[
            styles.dot,
            {
              top,
              right: DOT_EDGE_OFFSET,
              backgroundColor: dotColor,
            },
          ]}
        />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 20,
    overflow: 'hidden',
  },
  dot: {
    position: 'absolute',
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    opacity: 0.7,
  },
});
