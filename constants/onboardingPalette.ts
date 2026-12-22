export interface OnboardingPalette {
  background: string;
  ink: string;
  muted: string;
  accent: string;
  ctaBackground: string;
  ctaText: string;
  dotInactive: string;
  cardBorder: string;
  shadow: string;
  mediaBackground: string;
  screenBackground: string;
}

/**
 * Warm editorial onboarding palette sampled from the supplied reference.
 * Light is the exact reference look; dark keeps the same paper-and-ink hierarchy.
 */
export const ONBOARDING_PALETTES: Record<'light' | 'dark', OnboardingPalette> =
  {
    light: {
      background: '#F7F2EC',
      ink: '#1D1916',
      muted: '#6D665E',
      accent: '#1E5243',
      ctaBackground: '#1E1A17',
      ctaText: '#FDFBF7',
      dotInactive: '#8A837B',
      cardBorder: 'rgba(46, 36, 28, 0.10)',
      shadow: '#3A2B1E',
      mediaBackground: '#EDE3D6',
      screenBackground: '#F7F2E8',
    },
    dark: {
      background: '#141210',
      ink: '#F4EEE7',
      muted: '#B7ADA2',
      accent: '#62A49B',
      ctaBackground: '#F4EEE7',
      ctaText: '#1B1612',
      dotInactive: '#7A7068',
      cardBorder: 'rgba(255, 255, 255, 0.12)',
      shadow: '#000000',
      mediaBackground: '#211C18',
      screenBackground: '#F7F2E8',
    },
  };
