import { Text } from 'react-native';

import { ScreenContainer } from '../../../components/ScreenContainer';
import type { FavouritesScreenProps, HomeScreenProps } from '../../../navigation/types';
import { useAppTheme } from '../../../theme/useAppTheme';

/** Mounted in both the Home and Favourites stacks. */
type BookDetailsScreenProps = HomeScreenProps<'BookDetails'> | FavouritesScreenProps<'BookDetails'>;

// TODO Phase 5: fetch the work by id from Open Library and show its details.
export function BookDetailsScreen({ route }: BookDetailsScreenProps) {
  const theme = useAppTheme();
  const { id } = route.params;

  return (
    <ScreenContainer centered>
      <Text style={[theme.typography.heading, { color: theme.colors.text }]} testID="book-details-id">
        Book id: {id}
      </Text>
    </ScreenContainer>
  );
}
