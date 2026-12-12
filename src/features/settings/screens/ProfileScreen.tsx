import { Text, View } from 'react-native';

import { PrimaryButton } from '../../../components/PrimaryButton';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { logout } from '../../auth/authSlice';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';

export function ProfileScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  return (
    <ScreenContainer>
      <View>
        <Text style={[theme.typography.title, { color: theme.colors.text }]} testID="profile-name">
          {user ? `${user.firstName} ${user.lastName}` : ''}
        </Text>
        <Text style={[theme.typography.body, { color: theme.colors.textMuted }]} testID="profile-email">
          {user?.email}
        </Text>
      </View>

      {/* TODO Phase 8: add the dark mode switch here. */}

      <PrimaryButton title="Logout" icon="log-out" onPress={() => dispatch(logout())} testID="logout-button" />
    </ScreenContainer>
  );
}
