import { StyleSheet } from 'react-native';

import type { AppTheme } from '../../../theme/tokens';

export function makeAuthScreenStyles(theme: AppTheme) {
  return StyleSheet.create({
    cardTitle: { ...theme.typography.heading, color: theme.colors.text, marginBottom: theme.spacing.xs },
    cardSubtitle: { ...theme.typography.body, color: theme.colors.textMuted, marginBottom: theme.spacing.md },
    formError: { ...theme.typography.body, color: theme.colors.danger, marginBottom: theme.spacing.md },
    card: { marginBottom: theme.spacing.sm },
    links: { alignItems: 'center' },
  });
}
