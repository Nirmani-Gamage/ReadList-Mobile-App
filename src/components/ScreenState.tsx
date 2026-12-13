import { Feather } from '@expo/vector-icons';
import { type ReactNode, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { AppTheme } from '../theme/tokens';
import { useAppTheme } from '../theme/useAppTheme';
import type { FeatherIconName } from './icons';
import { PrimaryButton } from './PrimaryButton';

function makeStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.md,
      padding: theme.spacing.lg,
      backgroundColor: theme.colors.background,
    },
    title: { ...theme.typography.heading, color: theme.colors.text, textAlign: 'center' },
    iconCircle: {
      width: theme.sizes.emptyCircle,
      height: theme.sizes.emptyCircle,
      borderRadius: theme.radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primarySoft,
    },
    action: { marginTop: theme.spacing.sm, alignSelf: 'stretch', alignItems: 'center' },
    message: { ...theme.typography.body, color: theme.colors.textMuted, textAlign: 'center' },
  });
}

function useStateStyles() {
  const theme = useAppTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return { theme, styles };
}

function StateContainer({ children, testID }: { children: ReactNode; testID?: string }) {
  const { styles } = useStateStyles();
  return (
    <View style={styles.container} testID={testID}>
      {children}
    </View>
  );
}

type ErrorStateProps = {
  message?: string;
  /** Omit to hide the retry button (e.g. an invalid link that retrying cannot fix). */
  onRetry?: () => void;
};

export function ErrorState({
  message = "Couldn't load books. Check your connection and try again.",
  onRetry,
}: ErrorStateProps) {
  const { theme, styles } = useStateStyles();
  return (
    <StateContainer testID="error-state">
      <Feather name="alert-circle" size={theme.touchTarget} color={theme.colors.danger} />
      <Text style={styles.message} accessibilityRole="alert">
        {message}
      </Text>
      {onRetry ? <PrimaryButton title="Try again" icon="refresh-cw" onPress={onRetry} testID="retry-button" /> : null}
    </StateContainer>
  );
}

type EmptyStateProps = {
  icon?: FeatherIconName;
  title?: string;
  message: string;
  /** Optional call to action under the message, e.g. a PrimaryButton. */
  action?: ReactNode;
  /** Large variant: the icon sits in a soft primary circle. */
  large?: boolean;
};

export function EmptyState({ icon = 'inbox', title, message, action, large = false }: EmptyStateProps) {
  const { theme, styles } = useStateStyles();
  return (
    <StateContainer testID="empty-state">
      {large ? (
        <View style={styles.iconCircle}>
          <Feather name={icon} size={theme.touchTarget} color={theme.colors.primary} />
        </View>
      ) : (
        <Feather name={icon} size={theme.touchTarget} color={theme.colors.textMuted} />
      )}
      {title ? (
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      <Text style={styles.message}>{message}</Text>
      {action ? <View style={styles.action}>{action}</View> : null}
    </StateContainer>
  );
}
