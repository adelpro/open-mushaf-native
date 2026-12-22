export type OnboardingLayout = 'stacked' | 'wide';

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
