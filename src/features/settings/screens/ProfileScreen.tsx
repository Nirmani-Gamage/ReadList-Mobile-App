import { Feather } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '../../../components/Avatar';
import { Card } from '../../../components/Card';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import { logout } from '../../auth/authSlice';
import { DarkModeRow } from '../components/DarkModeRow';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

export function ProfileScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { flex: 1, backgroundColor: theme.colors.background },
        content: {
          flexGrow: 1,
          width: '100%',
          maxWidth: theme.sizes.readableWidth,
          alignSelf: 'center',
          gap: theme.spacing.lg,
          padding: theme.spacing.lg,
        },
        header: { alignItems: 'center', gap: theme.spacing.xs },
        name: { ...theme.typography.title, color: theme.colors.text, marginTop: theme.spacing.md, textAlign: 'center' },
        meta: { ...theme.typography.body, color: theme.colors.textMuted, textAlign: 'center' },
        sectionTitle: {
          ...theme.typography.caption,
          color: theme.colors.textMuted,
          paddingHorizontal: theme.spacing.md,
          paddingTop: theme.spacing.md,
          paddingBottom: theme.spacing.xs,
        },
        divider: { height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.border },
        infoRow: {
          minHeight: theme.touchTarget,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          marginBottom: theme.spacing.sm,
        },
        infoText: { flex: 1, gap: theme.spacing.xs / 2 },
        infoLabel: { ...theme.typography.caption, color: theme.colors.textMuted },
        infoValue: { ...theme.typography.body, color: theme.colors.text },
        // Pushes Logout to the bottom on tall screens; the ScrollView handles short ones.
        spacer: { flex: 1 },
        footer: { ...theme.typography.caption, color: theme.colors.textMuted, textAlign: 'center' },
      }),
    [theme],
  );

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Avatar uri={user?.image} size={theme.touchTarget * 2} ring testID="profile-avatar" />
        <Text style={styles.name} accessibilityRole="header" testID="profile-name">
          {user ? `${user.firstName} ${user.lastName}` : ''}
        </Text>
        {user ? <Text style={styles.meta}>@{user.username}</Text> : null}
        <Text style={styles.meta} testID="profile-email">
          {user?.email}
        </Text>
      </View>

      <Card padded={false} testID="settings-card">
        <Text style={styles.sectionTitle} accessibilityRole="header">
          Appearance
        </Text>
        <DarkModeRow />

        <View style={styles.divider} />

        <Text style={styles.sectionTitle} accessibilityRole="header">
          Account
        </Text>
        {/* Read-only: shown as information, not a button. */}
        <View style={styles.infoRow} accessible accessibilityLabel={`Email, ${user?.email ?? 'not available'}`}>
          <Feather name="mail" size={theme.typography.heading.fontSize + theme.spacing.xs} color={theme.colors.text} />
          <View style={styles.infoText}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue} numberOfLines={1} testID="account-email">
              {user?.email}
            </Text>
          </View>
        </View>
      </Card>

      <View style={styles.spacer} />

      <PrimaryButton
        title="Logout"
        icon="log-out"
        variant="danger-outline"
        onPress={() => dispatch(logout())}
        testID="logout-button"
      />
      <Text style={styles.footer}>ReadList v{APP_VERSION}</Text>
    </ScrollView>
  );
}
