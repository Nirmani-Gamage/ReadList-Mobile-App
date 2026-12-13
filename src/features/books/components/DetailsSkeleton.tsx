import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '../../../components/Skeleton';
import { useAppTheme } from '../../../theme/useAppTheme';

const COVER_ASPECT = 3 / 2;
const COVER_ON_BACKDROP = 0.7;
const TEXT_LINE_WIDTHS = ['100%', '100%', '94%', '60%'] as const;

/**
 * Details placeholder shaped like the hero and the description card. Screen readers
 * hear it once, as "Loading book".
 */
export function DetailsSkeleton() {
  const theme = useAppTheme();
  const coverHeight = theme.sizes.coverHero * COVER_ASPECT;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        screen: { flex: 1, backgroundColor: theme.colors.background },
        backdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: theme.sizes.heroBackdrop },
        hero: {
          paddingTop: Math.round(theme.sizes.heroBackdrop - coverHeight * COVER_ON_BACKDROP),
          paddingHorizontal: theme.spacing.lg,
          alignItems: 'center',
          gap: theme.spacing.sm,
        },
        // Opaque frame, so the cover block reads as separate from the backdrop block behind it.
        coverFrame: {
          marginBottom: theme.spacing.md,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.background,
          ...theme.shadow.md,
        },
        body: {
          width: '100%',
          maxWidth: theme.sizes.readableWidth,
          alignSelf: 'center',
          padding: theme.spacing.lg,
        },
        card: {
          gap: theme.spacing.sm,
          padding: theme.spacing.lg,
          borderRadius: theme.radius.lg,
          backgroundColor: theme.colors.surfaceRaised,
        },
      }),
    [theme, coverHeight],
  );

  return (
    <View
      style={styles.screen}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading book"
      testID="details-skeleton"
    >
      <View style={styles.backdrop}>
        <Skeleton width="100%" height="100%" radius={0} />
      </View>

      <View style={styles.hero}>
        <View style={styles.coverFrame}>
          <Skeleton width={theme.sizes.coverHero} height={coverHeight} radius={theme.radius.md} />
        </View>
        <Skeleton width="70%" height={theme.typography.display.fontSize} />
        <Skeleton width="45%" height={theme.typography.display.fontSize} />
        <Skeleton
          width={theme.spacing.xl * 2}
          height={theme.typography.caption.lineHeight}
          radius={theme.radius.pill}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.card}>
          {TEXT_LINE_WIDTHS.map((width, index) => (
            <Skeleton key={index} width={width} height={theme.typography.body.fontSize} />
          ))}
        </View>
      </View>
    </View>
  );
}
