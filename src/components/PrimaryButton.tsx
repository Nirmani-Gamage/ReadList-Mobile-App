import { Feather } from '@expo/vector-icons';
import { type ComponentProps, useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

type FeatherName = ComponentProps<typeof Feather>['name'];

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: FeatherName;
  testID?: string;
};

export function PrimaryButton({ title, onPress, loading = false, disabled = false, icon, testID }: PrimaryButtonProps) {
  const theme = useAppTheme();
  const isDisabled = disabled || loading;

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
        pressed: { opacity: 0.85 },
        disabled: { opacity: 0.6 },
        title: { ...theme.typography.heading, color: theme.colors.onPrimary },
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
      style={({ pressed }) => [styles.button, pressed && styles.pressed, isDisabled && styles.disabled]}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors.onPrimary} />
      ) : (
        <>
          {icon ? <Feather name={icon} size={theme.typography.heading.fontSize} color={theme.colors.onPrimary} /> : null}
          <Text style={styles.title}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}
