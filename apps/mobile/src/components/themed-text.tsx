import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'display' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'small' | 'label' | 'stat' | 'link';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'body', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  display: {
    fontFamily: Fonts.bold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  title: {
    fontFamily: Fonts.semiBold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  heading: {
    fontFamily: Fonts.semiBold,
    fontSize: 17,
    lineHeight: 24,
  },
  body: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  bodyStrong: {
    fontFamily: Fonts.medium,
    fontSize: 15,
    lineHeight: 22,
  },
  small: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  stat: {
    fontFamily: Fonts.bold,
    fontSize: 28,
    lineHeight: 32,
    fontVariant: ['tabular-nums'],
  },
  link: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: '#C6F432',
  },
});
