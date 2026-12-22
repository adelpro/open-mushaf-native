import { useEffect } from 'react';

import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Rect } from 'react-native-svg';

import { BAR_RADIUS, BAR_WIDTH } from '@/constants/readingChart';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const GROW_DURATION_MS = 420;

interface AnimatedBarProps {
  x: number;
  barHeight: number;
  drawableHeight: number;
  paddingTop: number;
  fill: string;
  opacity: number;
  stroke: string;
  strokeWidth: number;
  strokeDasharray?: string;
  /** Changes whenever the plotted dataset changes (period, metric, grouping). */
  animationKey: string;
}

/**
 * One chart bar that regrows from the baseline after a dataset change.
 * Adapted from the Open UI period switch snippet (Snippets 082): a short
 * fresh baseline bar rising to the current value, with no motion at all when
 * the user prefers reduced motion.
 */
export function AnimatedBar({
  x,
  barHeight,
  drawableHeight,
  paddingTop,
  fill,
  opacity,
  stroke,
  strokeWidth,
  strokeDasharray,
  animationKey,
}: AnimatedBarProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = 1;
      return;
    }
    progress.value = 0;
    progress.value = withTiming(1, {
      duration: GROW_DURATION_MS,
      easing: Easing.out(Easing.cubic),
    });
  }, [animationKey, progress, reduceMotion]);

  const animatedProps = useAnimatedProps(() => {
    const height = Math.max(barHeight * progress.value, 0);
    return {
      height,
      y: paddingTop + drawableHeight - height,
    };
  });

  return (
    <AnimatedRect
      x={x}
      y={paddingTop + drawableHeight - barHeight}
      width={BAR_WIDTH}
      height={Math.max(barHeight, 0)}
      rx={BAR_RADIUS}
      fill={fill}
      opacity={opacity}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={strokeDasharray}
      animatedProps={animatedProps}
    />
  );
}
