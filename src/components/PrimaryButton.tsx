import { Feather } from '@expo/vector-icons';
import { useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';
import type { FeatherIconName } from './icons';

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: FeatherIconName;
  /** 'danger-outline': transparent with danger text and border, for destructive actions like Logout. */
  variant?: 'primary' | 'danger-outline';
  testID?: string;
};

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  icon,
  variant = 'primary',
  testID,
}: PrimaryButtonProps) {
  const theme = useAppTheme();
  const isDisabled = disabled || loading;
  const outlined = variant === 'danger-outline';
  const contentColor = outlined ? theme.colors.danger : theme.colors.onPrimary;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        button: {
          minHeight: theme.touchTarget,
          paddingHorizontal: theme.spacing.lg,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.primary,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing.sm,
        },
        outlined: { backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.danger },
        pressed: { opacity: 0.85 },
        disabled: { opacity: 0.6 },
        title: { ...theme.typography.label },
      }),
    [theme],
  );

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        outlined && styles.outlined,
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <>
          {icon ? <Feather name={icon} size={theme.typography.heading.fontSize} color={contentColor} /> : null}
          <Text style={[styles.title, { color: contentColor }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}
