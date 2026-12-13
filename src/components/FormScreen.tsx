import { type ReactNode, useMemo } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppTheme } from '../theme/useAppTheme';

/** Safe-area, keyboard-aware, scrollable container for form screens. */
export function FormScreen({ children }: { children: ReactNode }) {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safeArea: { flex: 1, backgroundColor: theme.colors.background },
        flex: { flex: 1 },
        content: { flexGrow: 1, justifyContent: 'center', padding: theme.spacing.lg },
        // Keeps the form a comfortable width on tablets and in landscape.
        column: { width: '100%', maxWidth: theme.sizes.formWidth, alignSelf: 'center' },
      }),
    [theme],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.column}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
