import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '../../../components/Avatar';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import { logout } from '../../auth/authSlice';
import { DarkModeRow } from '../components/DarkModeRow';

export function ProfileScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { flex: 1, backgroundColor: theme.colors.background },
        content: { flexGrow: 1, gap: theme.spacing.lg, padding: theme.spacing.lg },
        header: { alignItems: 'center', gap: theme.spacing.xs },
        name: { ...theme.typography.title, color: theme.colors.text, marginTop: theme.spacing.sm, textAlign: 'center' },
        meta: { ...theme.typography.body, color: theme.colors.textMuted, textAlign: 'center' },
        sectionTitle: { ...theme.typography.caption, color: theme.colors.textMuted, marginBottom: theme.spacing.sm },
        // Pushes Logout to the bottom on tall screens; the ScrollView handles short ones.
        spacer: { flex: 1 },
      }),
    [theme],
  );

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Avatar uri={user?.image} size={theme.touchTarget * 2} testID="profile-avatar" />
        <Text style={styles.name} accessibilityRole="header" testID="profile-name">
          {user ? `${user.firstName} ${user.lastName}` : ''}
        </Text>
        {user ? <Text style={styles.meta}>@{user.username}</Text> : null}
        <Text style={styles.meta} testID="profile-email">
          {user?.email}
        </Text>
      </View>

      <View>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          Appearance
        </Text>
        <DarkModeRow />
      </View>

      <View style={styles.spacer} />

      <PrimaryButton title="Logout" icon="log-out" onPress={() => dispatch(logout())} testID="logout-button" />
    </ScrollView>
  );
}
