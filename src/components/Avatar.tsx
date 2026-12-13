import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

type AvatarProps = {
  uri?: string;
  size: number;
  /** Primary-coloured ring with a small gap around the picture, plus a soft shadow. */
  ring?: boolean;
  testID?: string;
};

/** Round profile picture with a Feather "user" placeholder when missing or failed. */
export function Avatar({ uri, size, ring = false, testID }: AvatarProps) {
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
        ring: {
          padding: theme.sizes.avatarRingGap,
          borderRadius: theme.radius.pill,
          borderWidth: theme.sizes.avatarRing,
          borderColor: theme.colors.primary,
          backgroundColor: theme.colors.background,
          ...theme.shadow.sm,
        },
      }),
    [theme, size],
  );

  const picture =
    !uri || uri === failedUri ? (
      <View style={styles.avatar} testID={testID ? `${testID}-placeholder` : undefined}>
        <Feather name="user" size={size / 2} color={theme.colors.textMuted} />
      </View>
    ) : (
      <Image
        source={{ uri }}
        style={styles.avatar}
        accessibilityIgnoresInvertColors
        onError={() => setFailedUri(uri)}
        testID={testID}
      />
    );

  return ring ? <View style={styles.ring}>{picture}</View> : picture;
}
