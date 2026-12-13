import { Feather } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

import { useReduceMotion } from '../hooks/useReduceMotion';
import { useAppTheme } from '../theme/useAppTheme';

type FavouriteButtonProps = {
  isFavourite: boolean;
  onPress: () => void;
  /** Book title, used in the accessibility label. */
  title: string;
  disabled?: boolean;
  /** Gives the unselected circle a background fill, for use on cards. */
  filled?: boolean;
  testID?: string;
};

/**
 * Heart toggle. Feather has no filled heart, so the selected state also gets a
 * filled circle in the favourite colour, which makes the state obvious at a glance.
 * Becoming a favourite plays a short scale "pop" (not on removal, not with reduce motion).
 */
export function FavouriteButton({
  isFavourite,
  onPress,
  title,
  disabled = false,
  filled = false,
  testID,
}: FavouriteButtonProps) {
  const theme = useAppTheme();
  const reduceMotion = useReduceMotion();
  const [scale] = useState(() => new Animated.Value(1));
  // Previous value, so only a change to favourited pops (not the first render).
  const wasFavourite = useRef(isFavourite);
  const { popScale, popUpMs } = theme.motion;

  useEffect(() => {
    const becameFavourite = isFavourite && !wasFavourite.current;
    wasFavourite.current = isFavourite;
    if (!becameFavourite || reduceMotion) {
      return undefined;
    }
    const pop = Animated.sequence([
      Animated.timing(scale, { toValue: popScale, duration: popUpMs, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 28, bounciness: 10 }),
    ]);
    pop.start();
    return () => {
      pop.stop();
      scale.setValue(1);
    };
  }, [isFavourite, reduceMotion, scale, popScale, popUpMs]);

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
        filled: { backgroundColor: theme.colors.background },
        selected: { backgroundColor: theme.colors.favourite, borderColor: theme.colors.favourite },
        pressed: { opacity: 0.7 },
        disabled: { opacity: 0.4 },
      }),
    [theme],
  );

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        hitSlop={theme.spacing.xs}
        accessibilityRole="button"
        accessibilityLabel={isFavourite ? `Remove ${title} from favourites` : `Add ${title} to favourites`}
        accessibilityState={{ selected: isFavourite, disabled }}
        style={({ pressed }) => [
          styles.button,
          filled && styles.filled,
          isFavourite && styles.selected,
          pressed && styles.pressed,
          disabled && styles.disabled,
        ]}
        testID={testID}
      >
        <Feather
          name="heart"
          size={theme.typography.heading.fontSize + theme.spacing.xs}
          color={isFavourite ? theme.colors.onPrimary : theme.colors.textMuted}
        />
      </Pressable>
    </Animated.View>
  );
}
