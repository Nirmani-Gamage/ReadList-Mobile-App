import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { IconButton } from '../../../components/IconButton';
import { useAppTheme } from '../../../theme/useAppTheme';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
  testID?: string;
};

/** Rounded search input with a leading search icon and a clear button while there is text. */
export function SearchBar({ value, onChangeText, onClear, testID = 'search-input' }: SearchBarProps) {
  const theme = useAppTheme();
  const [focused, setFocused] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        pill: {
          minHeight: theme.touchTarget,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: theme.spacing.md,
          borderRadius: theme.radius.pill,
          borderWidth: 1,
          borderColor: theme.colors.borderStrong,
          backgroundColor: theme.colors.surfaceRaised,
          ...theme.shadow.sm,
        },
        pillFocused: { borderColor: theme.colors.primary },
        input: {
          ...theme.typography.body,
          flex: 1,
          minHeight: theme.touchTarget,
          paddingHorizontal: theme.spacing.sm,
          color: theme.colors.text,
        },
        // Keeps the text clear of the pill's rounded end when there is no clear button.
        inputEnd: { marginRight: theme.spacing.md },
      }),
    [theme],
  );

  const hasText = value.length > 0;

  return (
    <View style={[styles.pill, focused && styles.pillFocused]}>
      <Feather name="search" size={theme.typography.heading.fontSize} color={theme.colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search books or authors"
        placeholderTextColor={theme.colors.textMuted}
        selectionColor={theme.colors.primary}
        cursorColor={theme.colors.primary}
        keyboardAppearance={theme.dark ? 'dark' : 'light'}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        onSubmitEditing={() => Keyboard.dismiss()}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel="Search books"
        style={[styles.input, !hasText && styles.inputEnd]}
        testID={testID}
      />
      {hasText ? (
        <IconButton icon="x" variant="plain" accessibilityLabel="Clear search" onPress={onClear} testID="search-clear" />
      ) : null}
    </View>
  );
}
