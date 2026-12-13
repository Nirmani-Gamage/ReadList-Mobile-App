import { StyleSheet } from 'react-native';

import type { AppTheme } from '../../../theme/tokens';

export function makeAuthScreenStyles(theme: AppTheme) {
  return StyleSheet.create({
    title: { ...theme.typography.display, color: theme.colors.text, marginBottom: theme.spacing.xs },
    subtitle: { ...theme.typography.body, color: theme.colors.textMuted, marginBottom: theme.spacing.lg },
    formError: { ...theme.typography.body, color: theme.colors.danger, marginBottom: theme.spacing.md },
    actions: { marginTop: theme.spacing.sm, gap: theme.spacing.sm },
    hint: { ...theme.typography.caption, color: theme.colors.textMuted, textAlign: 'center', marginTop: theme.spacing.md },
  });
}
