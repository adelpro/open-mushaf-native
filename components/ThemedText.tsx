import { StyleSheet, Text, type TextProps } from 'react-native';

import { useAtomValue } from 'jotai/react';

import { useThemeColor } from '@/hooks/useThemeColor';
import { appearanceHighContrast } from '@/jotai/atoms';

/**
 * Props for the ThemedText component.
 * Extends the default React Native `TextProps`.
 */
export type ThemedTextProps = TextProps & {
  /** Optional override for the light theme color. */
  lightColor?: string;
  /** Optional override for the dark theme color. */
  darkColor?: string;
  /** Stylistic variant determining the font size and weight. */
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

/**
 * A customized text component that automatically adapts its color based on the current theme.
 * Supports a variety of typographic styles like titles, links, and regular text.
 *
 * @param props - Mapped text properties and stylistic variants.
 * @returns A uniquely styled `<Text>` element tied to the user's theme setting.
 */
export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: ThemedTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  const highContrast = useAtomValue(appearanceHighContrast);
  // WCAG-aligned low-vision typography: +2 sp and a heavier face in contrast mode.
  const contrastStyle = highContrast
    ? type === 'title'
      ? styles.contrastTitle
      : type === 'subtitle'
        ? styles.contrastSubtitle
        : type === 'link'
          ? styles.contrastLink
          : type === 'defaultSemiBold'
            ? styles.contrastDefaultSemiBold
            : styles.contrastDefault
    : undefined;

  return (
    <Text
      style={[
        { color },
        type === 'default' ? styles.default : undefined,
        type === 'title' ? styles.title : undefined,
        type === 'defaultSemiBold' ? styles.defaultSemiBold : undefined,
        type === 'subtitle' ? styles.subtitle : undefined,
        type === 'link' ? styles.link : undefined,
        style,
        contrastStyle,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: {
    fontFamily: 'Tajawal_400Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  defaultSemiBold: {
    fontFamily: 'Tajawal_400Regular',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
  },
  title: {
    fontFamily: 'Tajawal_700Bold',
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: 'Tajawal_700Bold',
    fontSize: 20,
    fontWeight: 'bold',
  },
  link: {
    fontFamily: 'Tajawal_400Regular',
    lineHeight: 30,
    fontSize: 16,
    color: '#0a7ea4',
  },
  contrastDefault: {
    fontFamily: 'Tajawal_500Medium',
    fontSize: 18,
    lineHeight: 27,
  },
  contrastDefaultSemiBold: {
    fontFamily: 'Tajawal_700Bold',
    fontSize: 18,
    lineHeight: 27,
  },
  contrastTitle: {
    fontFamily: 'Tajawal_700Bold',
    fontSize: 34,
    lineHeight: 38,
  },
  contrastSubtitle: {
    fontFamily: 'Tajawal_700Bold',
    fontSize: 22,
    lineHeight: 28,
  },
  contrastLink: {
    fontFamily: 'Tajawal_500Medium',
    fontSize: 18,
    lineHeight: 32,
  },
});
