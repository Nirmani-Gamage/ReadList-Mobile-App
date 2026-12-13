import { Feather } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';
import type { FeatherIconName } from './icons';

type IconButtonProps = {
  icon: FeatherIconName;
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
  /** 'plain' drops the outline, e.g. for a button inside an input. */
  variant?: 'outlined' | 'plain';
  testID?: string;
};

/** Round, outlined Feather icon button with a touchTarget-sized hit area. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  disabled = false,
  variant = 'outlined',
  testID,
}: IconButtonProps) {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        button: {
          width: theme.touchTarget,
          height: theme.touchTarget,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: theme.radius.pill,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
        },
        plain: { borderWidth: 0 },
        pressed: { opacity: 0.7 },
        disabled: { opacity: 0.4 },
      }),
    [theme],
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={theme.spacing.xs}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        variant === 'plain' && styles.plain,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
      testID={testID}
    >
      <Feather name={icon} size={theme.typography.heading.fontSize + theme.spacing.xs} color={theme.colors.text} />
    </Pressable>
  );
}
