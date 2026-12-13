import { Feather } from '@expo/vector-icons';
import { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Switch, Text, View, useColorScheme } from 'react-native';

import { TextLink } from '../../../components/TextLink';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import { selectThemePreference, setThemePreference, toggleDarkMode } from '../themeSlice';

/** "Dark mode" settings row: the whole row toggles, and the Switch shows what's on screen. */
export function DarkModeRow() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const preference = useAppSelector(selectThemePreference);
  const systemIsDark = useColorScheme() === 'dark';
  const checked = theme.dark;

  const onToggle = useCallback(() => {
    dispatch(toggleDarkMode({ systemIsDark }));
  }, [dispatch, systemIsDark]);

  const onUseSystem = useCallback(() => {
    dispatch(setThemePreference('system'));
  }, [dispatch]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          minHeight: theme.touchTarget,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
        },
        pressed: { opacity: 0.85 },
        label: { ...theme.typography.body, color: theme.colors.text, flex: 1 },
        // The row sits inside a settings Card, which provides the surface and border.
        footer: { paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.sm },
        hint: { ...theme.typography.caption, color: theme.colors.textMuted },
      }),
    [theme],
  );

  return (
    <View>
      <Pressable
        onPress={onToggle}
        accessibilityRole="switch"
        accessibilityLabel="Dark mode"
        accessibilityState={{ checked }}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        testID="dark-mode-row"
      >
        <Feather name="moon" size={theme.typography.heading.fontSize + theme.spacing.xs} color={theme.colors.text} />
        <Text style={styles.label}>Dark mode</Text>
        <Switch
          value={checked}
          onValueChange={onToggle}
          trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
          thumbColor={checked ? theme.colors.onPrimary : theme.colors.surface}
          ios_backgroundColor={theme.colors.border}
          // The row is the accessible switch; hiding this avoids announcing two switches.
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          testID="dark-mode-switch"
        />
      </Pressable>

      <View style={styles.footer}>
        {preference === 'system' ? (
          <Text style={styles.hint} testID="theme-following-system">
            Following your phone&apos;s setting
          </Text>
        ) : (
          <TextLink title="Use system setting" onPress={onUseSystem} testID="use-system-theme" />
        )}
      </View>
    </View>
  );
}
