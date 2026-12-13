import { Feather } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { useReduceMotion } from '../hooks/useReduceMotion';
import { useAppTheme } from '../theme/useAppTheme';
import type { FeatherIconName } from './icons';

type SelectablePillProps = {
  label: string;
  icon?: FeatherIconName;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  /** 'radio' for one-of-many choices (shelves); 'button' for filters. */
  accessibilityRole?: 'button' | 'radio';
  /** Defaults to the visible label. */
  accessibilityLabel?: string;
  testID?: string;
};

/**
 * Pill that is either plain (surface) or selected (primary). Two stacked layers: the plain
 * pill, and a primary-filled copy on top whose opacity cross-fades on selection, so each
 * layer is legible at every moment of the fade. No fade with reduce motion on.
 */
export function SelectablePill({
  label,
  icon,
  selected,
  onPress,
  disabled = false,
  accessibilityRole = 'button',
  accessibilityLabel,
  testID,
}: SelectablePillProps) {
  const theme = useAppTheme();
  const reduceMotion = useReduceMotion();
  const [progress] = useState(() => new Animated.Value(selected ? 1 : 0));

  useEffect(() => {
    const toValue = selected ? 1 : 0;
    if (reduceMotion) {
      progress.setValue(toValue);
      return undefined;
    }
    const fade = Animated.timing(progress, { toValue, duration: theme.motion.chipFadeMs, useNativeDriver: true });
    fade.start();
    return () => fade.stop();
  }, [selected, reduceMotion, progress, theme.motion.chipFadeMs]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        pill: {
          minHeight: theme.touchTarget,
          borderRadius: theme.radius.pill,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surfaceRaised,
          overflow: 'hidden',
        },
        disabled: { opacity: 0.4 },
        layer: {
          flexGrow: 1,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing.sm,
          paddingHorizontal: theme.spacing.md,
        },
        selectedLayer: {
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundColor: theme.colors.primary,
        },
        // Same font in both layers, so the pill keeps its width when selected.
        label: { ...theme.typography.label, color: theme.colors.text },
        labelSelected: { ...theme.typography.label, color: theme.colors.onPrimary },
      }),
    [theme],
  );

  const iconSize = theme.typography.label.fontSize;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled }}
      style={[styles.pill, disabled && styles.disabled]}
      testID={testID}
    >
      <View style={styles.layer}>
        {icon ? <Feather name={icon} size={iconSize} color={theme.colors.textMuted} /> : null}
        <Text style={styles.label}>{label}</Text>
      </View>
      <Animated.View
        style={[styles.layer, styles.selectedLayer, { opacity: progress }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
      >
        {icon ? <Feather name={icon} size={iconSize} color={theme.colors.onPrimary} /> : null}
        <Text style={styles.labelSelected}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}
