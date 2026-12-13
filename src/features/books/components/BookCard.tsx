import { memo, useMemo, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { FavouriteButton } from '../../../components/FavouriteButton';
import { usePressScale } from '../../../hooks/usePressScale';
import type { AppTheme } from '../../../theme/tokens';
import { useAppTheme } from '../../../theme/useAppTheme';
import type { BookSummary } from '../types';
import { BookCover } from './BookCover';

type BookCardProps = {
  book: BookSummary;
  onPress: () => void;
  isFavourite?: boolean;
  onToggleFavourite?: () => void;
  /** Extra info under the author and year, e.g. the shelf badge on the Favourites tab. */
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

function makeStyles(theme: AppTheme) {
  return StyleSheet.create({
    // Outer wrapper carries the list's layout style and the press scale.
    wrapper: { flex: 1 },
    card: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
      minHeight: theme.touchTarget,
      padding: theme.spacing.md,
      borderRadius: theme.radius.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceRaised,
      ...theme.shadow.sm,
    },
    info: { flex: 1, gap: theme.spacing.xs },
    title: { ...theme.typography.heading, color: theme.colors.text },
    author: { ...theme.typography.body, color: theme.colors.textMuted },
    meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.xs, marginTop: theme.spacing.xs },
    yearPill: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs / 2,
      borderRadius: theme.radius.pill,
      backgroundColor: theme.colors.background,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
    },
    year: { ...theme.typography.caption, color: theme.colors.textMuted },
    favourite: { alignSelf: 'flex-start' },
  });
}

function BookCardComponent({ book, onPress, isFavourite = false, onToggleFavourite, footer, style }: BookCardProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { scale, onPressIn, onPressOut } = usePressScale();

  return (
    <Animated.View style={[styles.wrapper, style, { transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        accessibilityRole="button"
        accessibilityLabel={`${book.title} by ${book.author}`}
        accessibilityHint="Opens book details"
        testID={`book-card-${book.id}`}
        style={styles.card}
      >
        <BookCover
          coverId={book.coverId}
          width={theme.sizes.coverSm}
          shadow="sm"
          testID={`book-card-cover-${book.id}`}
        />

        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {book.title}
          </Text>
          <Text style={styles.author} numberOfLines={1}>
            {book.author}
          </Text>
          {book.firstPublishYear || footer ? (
            <View style={styles.meta}>
              {book.firstPublishYear ? (
                <View style={styles.yearPill}>
                  <Text style={styles.year} accessibilityLabel={`First published ${book.firstPublishYear}`}>
                    {book.firstPublishYear}
                  </Text>
                </View>
              ) : null}
              {footer}
            </View>
          ) : null}
        </View>

        {onToggleFavourite ? (
          // The nested Pressable takes the touch, so the card's onPress (and press scale) does not fire.
          <View style={styles.favourite}>
            <FavouriteButton
              isFavourite={isFavourite}
              onPress={onToggleFavourite}
              title={book.title}
              filled
              testID={`favourite-toggle-${book.id}`}
            />
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

export const BookCard = memo(BookCardComponent);
