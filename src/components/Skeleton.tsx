import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, StyleSheet, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { useReduceMotion } from '../hooks/useReduceMotion';
import { useAppTheme } from '../theme/useAppTheme';

type SkeletonProps = {
  width?: DimensionValue;
  height?: DimensionValue;
  /** Corner radius; defaults to theme.radius.sm. */
  radius?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/**
 * A placeholder block that pulses while content loads. With reduce motion on it stays still.
 * Hidden from screen readers: label the surrounding layout instead (e.g. "Loading books").
 */
export function Skeleton({ width = '100%', height = 16, radius, style, testID }: SkeletonProps) {
  const theme = useAppTheme();
  const reduceMotion = useReduceMotion();
  const [opacity] = useState(() => new Animated.Value(1));
  const { pulseMs, pulseMinOpacity } = theme.motion;

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);
      return undefined;
    }
    const fade = (toValue: number) =>
      Animated.timing(opacity, { toValue, duration: pulseMs, easing: Easing.inOut(Easing.ease), useNativeDriver: true });
    const pulse = Animated.loop(Animated.sequence([fade(pulseMinOpacity), fade(1)]));
    pulse.start();
    return () => pulse.stop();
  }, [reduceMotion, opacity, pulseMs, pulseMinOpacity]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        block: { backgroundColor: theme.colors.border, borderRadius: radius ?? theme.radius.sm },
      }),
    [theme, radius],
  );

  return (
    <Animated.View
      style={[styles.block, { width, height, opacity }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID={testID}
    />
  );
}
