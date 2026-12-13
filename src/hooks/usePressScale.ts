import { useCallback, useState } from 'react';
import { Animated } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';
import { useReduceMotion } from './useReduceMotion';

/**
 * A subtle "press in" for cards: scales to theme.motion.pressScale with a spring and back.
 * Put `scale` in an Animated.View transform and the handlers on the Pressable.
 * Does nothing when the user has reduce motion on.
 */
export function usePressScale() {
  const theme = useAppTheme();
  const reduceMotion = useReduceMotion();
  const [scale] = useState(() => new Animated.Value(1));
  const pressScale = theme.motion.pressScale;

  const springTo = useCallback(
    (toValue: number) => {
      Animated.spring(scale, { toValue, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
    },
    [scale],
  );

  const onPressIn = useCallback(() => {
    if (!reduceMotion) {
      springTo(pressScale);
    }
  }, [reduceMotion, springTo, pressScale]);

  const onPressOut = useCallback(() => springTo(1), [springTo]);

  return { scale, onPressIn, onPressOut };
}
