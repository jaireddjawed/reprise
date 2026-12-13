import { Platform } from 'react-native';

// Dark-first palette: layered blue-black surfaces with one electric accent.
// Win/loss/live colors are reserved for scoring states.
export const Colors = {
  background: '#0A0D12',
  surface: '#12161E',
  surfaceRaised: '#1A202B',
  border: '#252D3A',
  text: '#E9EDF3',
  textSecondary: '#8691A3',
  textMuted: '#556070',
  accent: '#C6F432',
  onAccent: '#0A0D12',
  win: '#3DDC97',
  loss: '#FF5468',
  live: '#FF5468',
  warning: '#FFB020',
} as const;

export type ThemeColor = keyof typeof Colors;

// IBM Plex Mono, one file per weight. Android ignores fontWeight for custom
// fonts, so styles pick the weight by family name instead.
export const Fonts = {
  regular: 'IBMPlexMono_400Regular',
  medium: 'IBMPlexMono_500Medium',
  semiBold: 'IBMPlexMono_600SemiBold',
  bold: 'IBMPlexMono_700Bold',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  small: 6,
  medium: 10,
  large: 16,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 640;
