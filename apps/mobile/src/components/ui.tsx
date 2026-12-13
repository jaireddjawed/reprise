import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

export function Wordmark({ size = 'display' }: { size?: 'display' | 'title' }) {
  const cursor = size === 'display' ? styles.cursorLarge : styles.cursorSmall;
  return (
    <View style={styles.wordmark} accessibilityRole="header" accessibilityLabel="Reprise">
      <ThemedText type={size}>REPRISE</ThemedText>
      <View style={[styles.cursor, cursor]} />
    </View>
  );
}

export function Label({ children, color = 'textSecondary' }: { children: ReactNode; color?: keyof typeof Colors }) {
  return (
    <ThemedText type="label" themeColor={color}>
      {children}
    </ThemedText>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Chip({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'accent' | 'live' }) {
  const toneStyle = tone === 'accent' ? styles.chipAccent : tone === 'live' ? styles.chipLive : styles.chipNeutral;
  const textColor = tone === 'accent' ? 'onAccent' : tone === 'live' ? 'text' : 'textSecondary';
  return (
    <View style={[styles.chip, toneStyle]}>
      <ThemedText type="label" themeColor={textColor}>
        {children}
      </ThemedText>
    </View>
  );
}

export function Button({
  title,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  icon,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: ReactNode;
}) {
  const variantStyle = { primary: styles.primary, secondary: styles.secondary, ghost: styles.ghost }[variant];
  // A faded accent reads as muddy olive on the dark background, so disabled
  // buttons switch to a flat surface instead.
  const textColor = disabled ? 'textMuted' : variant === 'primary' ? 'onAccent' : 'text';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [styles.button, variantStyle, pressed && styles.pressed, disabled && styles.disabled]}>
      {loading ? (
        <ActivityIndicator color={Colors[textColor]} />
      ) : (
        <>
          {icon}
          <ThemedText style={styles.buttonText} themeColor={textColor}>
            {title}
          </ThemedText>
        </>
      )}
    </Pressable>
  );
}

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Label>{label}</Label>
      <TextInput
        placeholderTextColor={Colors.textMuted}
        selectionColor={Colors.accent}
        cursorColor={Colors.accent}
        {...input}
        onFocus={(e) => {
          setFocused(true);
          input.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          input.onBlur?.(e);
        }}
        style={[styles.input, focused && styles.inputFocused, error ? styles.inputError : null]}
      />
      {error ? <ErrorText>{error}</ErrorText> : null}
    </View>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <ThemedText type="small" themeColor="loss">
      {children}
    </ThemedText>
  );
}

export function Divider({ label }: { label?: string }) {
  return (
    <View style={styles.divider}>
      <View style={styles.rule} />
      {label ? <Label color="textMuted">{label}</Label> : null}
      <View style={styles.rule} />
    </View>
  );
}

const styles = StyleSheet.create({
  wordmark: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.one,
  },
  cursor: {
    backgroundColor: Colors.accent,
  },
  cursorLarge: {
    width: 14,
    height: 30,
    marginBottom: 5,
  },
  cursorSmall: {
    width: 10,
    height: 22,
    marginBottom: 4,
  },
  card: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.large,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  chip: {
    alignSelf: 'flex-start',
    borderRadius: Radius.small,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  chipNeutral: {
    backgroundColor: Colors.surfaceRaised,
  },
  chipAccent: {
    backgroundColor: Colors.accent,
  },
  chipLive: {
    backgroundColor: Colors.live,
  },
  button: {
    minHeight: 50,
    borderRadius: Radius.medium,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  primary: {
    backgroundColor: Colors.accent,
  },
  secondary: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  buttonText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    backgroundColor: Colors.surfaceRaised,
    borderColor: Colors.surfaceRaised,
  },
  field: {
    gap: Spacing.two,
  },
  input: {
    minHeight: 50,
    borderRadius: Radius.medium,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.three,
    color: Colors.text,
    fontFamily: Fonts.regular,
    fontSize: 15,
  },
  inputFocused: {
    borderColor: Colors.accent,
  },
  inputError: {
    borderColor: Colors.loss,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  rule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
});
