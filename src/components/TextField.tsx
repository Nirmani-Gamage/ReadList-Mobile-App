import { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

type TextFieldProps = Omit<
  TextInputProps,
  'style' | 'placeholderTextColor' | 'selectionColor' | 'cursorColor' | 'keyboardAppearance'
> & {
  label: string;
  error?: string;
};

export function TextField({ label, error, testID, onFocus, onBlur, ...inputProps }: TextFieldProps) {
  const theme = useAppTheme();
  const [focused, setFocused] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: { marginBottom: theme.spacing.md },
        label: { ...theme.typography.caption, color: theme.colors.text, marginBottom: theme.spacing.xs },
        input: {
          ...theme.typography.body,
          minHeight: theme.touchTarget,
          paddingHorizontal: theme.spacing.md,
          borderRadius: theme.radius.md,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
          color: theme.colors.text,
        },
        inputFocused: { borderColor: theme.colors.primary },
        inputError: { borderColor: theme.colors.danger },
        error: { ...theme.typography.caption, color: theme.colors.danger, marginTop: theme.spacing.xs },
      }),
    [theme],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        testID={testID}
        accessibilityLabel={label}
        placeholderTextColor={theme.colors.textMuted}
        selectionColor={theme.colors.primary}
        cursorColor={theme.colors.primary}
        keyboardAppearance={theme.dark ? 'dark' : 'light'}
        style={[styles.input, focused && styles.inputFocused, error ? styles.inputError : null]}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
      />
      {error ? (
        <Text
          style={styles.error}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID={testID ? `${testID}-error` : undefined}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
