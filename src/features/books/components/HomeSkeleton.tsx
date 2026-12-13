import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '../../../components/Skeleton';
import { useAppTheme } from '../../../theme/useAppTheme';

const FEATURED_COUNT = 3;
const CARD_COUNT = 5;
const COVER_ASPECT = 3 / 2;

/**
 * First-load placeholders shaped like the Home content: a section heading, a row of
 * featured covers, a second heading and the book cards. The real greeting and chips stay
 * visible above it. Screen readers hear one "Loading books" instead of each block.
 */
export function FeaturedSkeleton() {
  const theme = useAppTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        section: { gap: theme.spacing.md },
        row: { flexDirection: 'row', gap: theme.spacing.md, overflow: 'hidden' },
        item: { width: theme.sizes.coverFeatured, gap: theme.spacing.sm },
      }),
    [theme],
  );

  return (
    <View
      style={styles.section}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading books"
      testID="home-skeleton"
    >
      <Skeleton width="55%" height={theme.typography.heading.lineHeight} />
      <View style={styles.row}>
        {Array.from({ length: FEATURED_COUNT }, (_, index) => (
          <View key={index} style={styles.item}>
            <Skeleton
              width={theme.sizes.coverFeatured}
              height={theme.sizes.coverFeatured * COVER_ASPECT}
              radius={theme.radius.md}
            />
            <Skeleton width="80%" height={theme.typography.subheading.fontSize} />
          </View>
        ))}
      </View>
      <Skeleton width="30%" height={theme.typography.heading.lineHeight} />
    </View>
  );
}

export function CardListSkeleton() {
  const theme = useAppTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        list: { gap: theme.spacing.md },
        card: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          padding: theme.spacing.md,
          borderRadius: theme.radius.lg,
          backgroundColor: theme.colors.surfaceRaised,
        },
        info: { flex: 1, gap: theme.spacing.sm },
      }),
    [theme],
  );

  return (
    <View style={styles.list} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <View key={index} style={styles.card}>
          <Skeleton width={theme.sizes.coverSm} height={theme.sizes.coverSm * COVER_ASPECT} radius={theme.radius.md} />
          <View style={styles.info}>
            <Skeleton width="75%" height={theme.typography.heading.fontSize} />
            <Skeleton width="50%" height={theme.typography.body.fontSize} />
            <Skeleton width={theme.spacing.xl * 2} height={theme.typography.caption.lineHeight} radius={theme.radius.pill} />
          </View>
        </View>
      ))}
    </View>
  );
}
