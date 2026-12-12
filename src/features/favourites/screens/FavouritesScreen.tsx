import { Feather } from '@expo/vector-icons';
import { Text } from 'react-native';

import { ScreenContainer } from '../../../components/ScreenContainer';
import { useAppTheme } from '../../../theme/useAppTheme';

// TODO Phase 6: list saved favourites from the Redux favourites slice.
export function FavouritesScreen() {
  const theme = useAppTheme();

  return (
    <ScreenContainer centered>
      <Feather name="heart" size={theme.touchTarget} color={theme.colors.textMuted} />
      <Text style={[theme.typography.heading, { color: theme.colors.text }]}>No favourites yet</Text>
      <Text style={[theme.typography.body, { color: theme.colors.textMuted, textAlign: 'center' }]}>
        Books you save will appear here.
      </Text>
    </ScreenContainer>
  );
}
