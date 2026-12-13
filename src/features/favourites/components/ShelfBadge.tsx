import { Feather } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '../../../theme/useAppTheme';
import { getShelfInfo, type Shelf } from '../favouritesSlice';

/** Small read-only pill showing a favourite's shelf, e.g. "Reading". */
export function ShelfBadge({ shelf, testID }: { shelf: Shelf; testID?: string }) {
  const theme = useAppTheme();
  const { label, icon } = getShelfInfo(shelf);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        pill: {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: theme.spacing.xs,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: theme.spacing.xs / 2,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.primarySoft,
        },
        label: { ...theme.typography.caption, color: theme.colors.primary },
      }),
    [theme],
  );

  return (
    <View style={styles.pill} accessible accessibilityLabel={`Shelf: ${label}`} testID={testID}>
      <Feather name={icon} size={theme.typography.caption.fontSize} color={theme.colors.primary} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}
