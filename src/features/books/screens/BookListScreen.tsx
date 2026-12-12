import { Text } from 'react-native';

import { PrimaryButton } from '../../../components/PrimaryButton';
import { ScreenContainer } from '../../../components/ScreenContainer';
import type { HomeScreenProps } from '../../../navigation/types';
import { useAppTheme } from '../../../theme/useAppTheme';

// TODO Phase 4: replace this placeholder with the Open Library search and book list.
export function BookListScreen({ navigation }: HomeScreenProps<'BookList'>) {
  const theme = useAppTheme();

  return (
    <ScreenContainer centered>
      <Text style={[theme.typography.body, { color: theme.colors.textMuted }]}>Book list coming soon.</Text>
      <PrimaryButton
        title="Open sample book"
        icon="book"
        onPress={() => navigation.navigate('BookDetails', { id: 'OL45804W' })}
        testID="open-sample-book"
      />
    </ScreenContainer>
  );
}
