import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

type AvatarProps = {
  uri?: string;
  size: number;
  testID?: string;
};

/** Round profile picture with a Feather "user" placeholder when missing or failed. */
export function Avatar({ uri, size, testID }: AvatarProps) {
  const theme = useAppTheme();
  // Tracks the failed URL (not a boolean) so a new picture gets a fresh attempt.
  const [failedUri, setFailedUri] = useState<string | undefined>(undefined);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        avatar: {
          width: size,
          height: size,
          borderRadius: theme.radius.pill,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        },
      }),
    [theme, size],
  );

  if (!uri || uri === failedUri) {
    return (
      <View style={styles.avatar} testID={testID ? `${testID}-placeholder` : undefined}>
        <Feather name="user" size={size / 2} color={theme.colors.textMuted} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={styles.avatar}
      accessibilityIgnoresInvertColors
      onError={() => setFailedUri(uri)}
      testID={testID}
    />
  );
}
