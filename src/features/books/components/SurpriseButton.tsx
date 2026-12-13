import { Feather } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useAppTheme } from '../../../theme/useAppTheme';

type SurpriseButtonProps = {
  onPress: () => void;
  disabled?: boolean;
};

/** Soft pill in the Home header that opens a random book from the current subject. */
export function SurpriseButton({ onPress, disabled = false }: SurpriseButtonProps) {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        pill: {
          minHeight: theme.touchTarget,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.sm,
          paddingHorizontal: theme.spacing.md,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.primarySoft,
        },
        pressed: { opacity: 0.8 },
        disabled: { opacity: 0.4 },
        label: { ...theme.typography.label, color: theme.colors.primary },
      }),
    [theme],
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel="Surprise me: open a random book"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.pill, pressed && styles.pressed, disabled && styles.disabled]}
      testID="surprise-me"
    >
      <Feather name="shuffle" size={theme.typography.label.fontSize} color={theme.colors.primary} />
      <Text style={styles.label}>Surprise me</Text>
    </Pressable>
  );
}
