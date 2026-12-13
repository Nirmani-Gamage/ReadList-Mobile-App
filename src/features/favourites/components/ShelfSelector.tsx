import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { SelectablePill } from '../../../components/SelectablePill';
import { useAppTheme } from '../../../theme/useAppTheme';
import { SHELVES, type Shelf } from '../favouritesSlice';

type ShelfSelectorProps = {
  /** The book's shelf, or undefined if it isn't a favourite (then nothing is highlighted). */
  current?: Shelf;
  onSelect: (shelf: Shelf) => void;
  disabled?: boolean;
  /** Left-aligned on wide layouts, centred on phones. */
  align?: 'center' | 'start';
};

/** Three radio pills: Want to read / Reading / Finished. Wraps onto two lines on small phones. */
export function ShelfSelector({ current, onSelect, disabled = false, align = 'center' }: ShelfSelectorProps) {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        group: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: align === 'center' ? 'center' : 'flex-start',
          // Full width of the info column, so the pills wrap instead of overflowing.
          alignSelf: 'stretch',
          gap: theme.spacing.sm,
          marginTop: theme.spacing.sm,
        },
      }),
    [theme, align],
  );

  return (
    <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel="Reading shelf" testID="shelf-selector">
      {SHELVES.map(({ id, label, icon }) => (
        <SelectablePill
          key={id}
          label={label}
          icon={icon}
          selected={id === current}
          onPress={() => onSelect(id)}
          disabled={disabled}
          accessibilityRole="radio"
          accessibilityLabel={`Mark as ${label}`}
          testID={`shelf-option-${id}`}
        />
      ))}
    </View>
  );
}
