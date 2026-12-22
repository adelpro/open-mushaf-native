export type OnboardingLayout = 'stacked' | 'wide';
export type OnboardingSwipeAction = 'next' | 'previous' | 'cancel';

const SWIPE_MIN_DISTANCE = 48;
const SWIPE_MAX_DISTANCE = 96;
const SWIPE_WIDTH_RATIO = 0.16;
const SWIPE_VELOCITY_THRESHOLD = 0.35;
const SWIPE_EDGE_RESISTANCE = 0.22;

export const ONBOARDING_WIDE_MIN_WIDTH = 600;
export const ONBOARDING_SIDE_PADDING = 22;

export interface OnboardingMetrics {
  layout: OnboardingLayout;
  contentWidth: number;
  stageWidth: number;
  stageHeight: number;
  singleImageWidth: number;
  mediaWidth: number;
  mediaHeight: number;
}

/**
 * Onboarding layout model driven only by live window width.
 * - compact/folded phones (< 600) keep the stacked collage from the mobile reference
 * - medium/expanded windows (>= 600: unfolded foldables, tablets, desktop) use the wide hero
 */
export function getOnboardingLayout(width: number): OnboardingLayout {
  return width >= ONBOARDING_WIDE_MIN_WIDTH ? 'wide' : 'stacked';
}

export function getOnboardingMetrics(width: number): OnboardingMetrics {
  const layout = getOnboardingLayout(width);
  const contentWidth = Math.max(width - ONBOARDING_SIDE_PADDING * 2, 0);
  const stageWidth = Math.min(contentWidth, 430);
  const singleImageWidth = Math.min(contentWidth * 0.842, 340);
  const mediaWidth = Math.min(width * 0.845, 1360);
  const mediaHeight = Math.max(250, Math.min(mediaWidth / 3, 460));

  return {
    layout,
    contentWidth,
    stageWidth,
    stageHeight: stageWidth / 0.791,
    singleImageWidth,
    mediaWidth,
    mediaHeight,
  };
}

/**
 * Decides whether a horizontal onboarding drag should advance, go back or
 * spring back to the current slide. Short drags cancel; a fast flick commits
 * even below the distance threshold; the first/last slide cannot be crossed.
 */
export function getOnboardingSwipeAction(
  dx: number,
  vx: number,
  width: number,
  step: number,
  lastStep: number,
): OnboardingSwipeAction {
  const distanceThreshold = Math.min(
    SWIPE_MAX_DISTANCE,
    Math.max(SWIPE_MIN_DISTANCE, width * SWIPE_WIDTH_RATIO),
  );
  const wantsNext = dx <= -distanceThreshold || vx <= -SWIPE_VELOCITY_THRESHOLD;
  const wantsPrevious =
    dx >= distanceThreshold || vx >= SWIPE_VELOCITY_THRESHOLD;

  if (wantsNext && step < lastStep) return 'next';
  if (wantsPrevious && step > 0) return 'previous';
  return 'cancel';
}

/**
 * Adds rubber-band resistance when dragging past the first or last slide.
 */
export function applyOnboardingEdgeResistance(
  dx: number,
  step: number,
  lastStep: number,
): number {
  const pullingPastEdge =
    (step === 0 && dx > 0) || (step === lastStep && dx < 0);
  return pullingPastEdge ? dx * SWIPE_EDGE_RESISTANCE : dx;
}
