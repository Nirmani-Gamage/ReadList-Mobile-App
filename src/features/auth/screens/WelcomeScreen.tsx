import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../../../components/PrimaryButton';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import { logout } from '../authSlice';

/** TEMPORARY until Phase 3 navigation: placeholder signed-in screen. */
export function WelcomeScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing.lg,
          padding: theme.spacing.lg,
          backgroundColor: theme.colors.background,
        },
        greeting: { ...theme.typography.title, color: theme.colors.text },
      }),
    [theme],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.greeting} accessibilityRole="header" testID="welcome-greeting">
        Hi, {user?.firstName}
      </Text>
      <PrimaryButton title="Logout" icon="log-out" onPress={() => dispatch(logout())} testID="logout-button" />
    </View>
  );
}
