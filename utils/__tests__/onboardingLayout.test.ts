import { describe, expect, it } from 'vitest';

import {
  applyOnboardingEdgeResistance,
  getOnboardingLayout,
  getOnboardingMetrics,
  getOnboardingSwipeAction,
  ONBOARDING_WIDE_MIN_WIDTH,
} from '../onboardingLayout';

describe('onboardingLayout', () => {
  it('uses the stacked collage on phones and folded cover displays', () => {
    expect(ONBOARDING_WIDE_MIN_WIDTH).toBe(600);
    expect(getOnboardingLayout(320)).toBe('stacked');
    expect(getOnboardingLayout(411)).toBe('stacked'); // folded foldable cover
    expect(getOnboardingLayout(599)).toBe('stacked');
  });

  it('uses the wide hero on unfolded foldables, tablets and desktop', () => {
    expect(getOnboardingLayout(600)).toBe('wide');
    expect(getOnboardingLayout(701)).toBe('wide'); // unfolded foldable portrait
    expect(getOnboardingLayout(841)).toBe('wide'); // unfolded foldable landscape
    expect(getOnboardingLayout(1280)).toBe('wide'); // tablet landscape
    expect(getOnboardingLayout(1600)).toBe('wide'); // desktop browser
  });

  it('scales the stacked hero to fit the available column', () => {
    const folded = getOnboardingMetrics(411);
    expect(folded.stageWidth).toBe(367);
    expect(folded.stageHeight).toBeCloseTo(463.97, 1);
    expect(folded.singleImageWidth).toBeCloseTo(309.01, 1);
  });

  it('grows the wide media panel and caps it on desktop', () => {
    const unfoldedPortrait = getOnboardingMetrics(701);
    expect(unfoldedPortrait.mediaWidth).toBeCloseTo(592.35, 1);
    expect(unfoldedPortrait.mediaHeight).toBe(250);

    const desktop = getOnboardingMetrics(1600);
    expect(desktop.mediaWidth).toBe(1352);
    expect(desktop.mediaHeight).toBeCloseTo(450.67, 1);

    const ultrawide = getOnboardingMetrics(2400);
    expect(ultrawide.mediaWidth).toBe(1360);
    expect(ultrawide.mediaHeight).toBeCloseTo(453.33, 1);
  });
});

describe('onboarding swipe decisions', () => {
  it('cancels a short slow drag', () => {
    expect(getOnboardingSwipeAction(-24, -0.05, 390, 1, 2)).toBe('cancel');
  });

  it('commits next and previous past the distance threshold', () => {
    expect(getOnboardingSwipeAction(-70, -0.05, 390, 0, 2)).toBe('next');
    expect(getOnboardingSwipeAction(70, 0.05, 390, 1, 2)).toBe('previous');
  });

  it('commits a fast flick even below the distance threshold', () => {
    expect(getOnboardingSwipeAction(-30, -0.6, 390, 0, 2)).toBe('next');
    expect(getOnboardingSwipeAction(30, 0.6, 390, 1, 2)).toBe('previous');
  });

  it('does not cross the first or last slide', () => {
    expect(getOnboardingSwipeAction(120, 0.8, 390, 0, 2)).toBe('cancel');
    expect(getOnboardingSwipeAction(-120, -0.8, 390, 2, 2)).toBe('cancel');
  });

  it('adds resistance only when pulling past an edge', () => {
    expect(applyOnboardingEdgeResistance(100, 1, 2)).toBe(100);
    expect(applyOnboardingEdgeResistance(100, 0, 2)).toBe(22);
    expect(applyOnboardingEdgeResistance(-100, 2, 2)).toBe(-22);
  });
});
