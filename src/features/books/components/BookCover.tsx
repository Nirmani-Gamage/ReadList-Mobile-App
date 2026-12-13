import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { useAppTheme } from '../../../theme/useAppTheme';
import { coverUrl, type CoverSize } from '../types';

type BookCoverProps = {
  coverId?: number;
  width: number;
  size?: CoverSize;
  /** Adds theme.shadow.sm / md. The shadow sits on a wrapper, because the cover itself clips. */
  shadow?: 'sm' | 'md';
  testID?: string;
};

const COVER_ASPECT_RATIO = 2 / 3;

/** 2:3 cover image with a themed placeholder when there is no cover or it fails to load. */
export function BookCover({ coverId, width, size = 'M', shadow, testID }: BookCoverProps) {
  const theme = useAppTheme();
  const uri = coverUrl(coverId, size);
  // Tracks the failed URL (not a boolean) so a new coverId gets a fresh attempt.
  const [failedUri, setFailedUri] = useState<string | undefined>(undefined);

  const styles = useMemo(() => {
    const borderRadius = width > theme.touchTarget ? theme.radius.md : theme.radius.sm;
    return StyleSheet.create({
      cover: {
        width,
        aspectRatio: COVER_ASPECT_RATIO,
        borderRadius,
        backgroundColor: theme.colors.border,
        overflow: 'hidden',
      },
      placeholder: { alignItems: 'center', justifyContent: 'center' },
      shadowWrap: { width, borderRadius, backgroundColor: theme.colors.border },
    });
  }, [theme, width]);

  const cover =
    !uri || uri === failedUri ? (
      <View style={[styles.cover, styles.placeholder]} testID={testID ? `${testID}-placeholder` : undefined}>
        <Feather name="book" size={Math.max(theme.spacing.lg, width / 4)} color={theme.colors.textMuted} />
      </View>
    ) : (
      <Image
        source={{ uri }}
        style={styles.cover}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
        onError={() => setFailedUri(uri)}
        testID={testID}
      />
    );

  return shadow ? <View style={[styles.shadowWrap, theme.shadow[shadow]]}>{cover}</View> : cover;
}
