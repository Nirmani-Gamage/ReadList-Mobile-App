import { Feather } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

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
  );
}
