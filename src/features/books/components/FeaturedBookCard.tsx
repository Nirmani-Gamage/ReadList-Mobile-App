import { memo, useCallback, useMemo } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';

import { usePressScale } from '../../../hooks/usePressScale';
import { useAppTheme } from '../../../theme/useAppTheme';
import type { BookId, BookSummary } from '../types';
import { BookCover } from './BookCover';

type FeaturedBookCardProps = {
  book: BookSummary;
  onOpen: (id: BookId) => void;
};

/** Large cover with a two-line serif title, for the horizontal Featured row. */
function FeaturedBookCardComponent({ book, onOpen }: FeaturedBookCardProps) {
  const theme = useAppTheme();
  const { scale, onPressIn, onPressOut } = usePressScale();
  const onPress = useCallback(() => onOpen(book.id), [onOpen, book.id]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: { width: theme.sizes.coverFeatured, gap: theme.spacing.sm },
        title: { ...theme.typography.subheading, color: theme.colors.text },
      }),
    [theme],
  );

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        accessibilityRole="button"
        accessibilityLabel={`${book.title} by ${book.author}`}
        accessibilityHint="Opens book details"
        style={styles.card}
        testID={`featured-card-${book.id}`}
      >
        <BookCover coverId={book.coverId} width={theme.sizes.coverFeatured} size="L" shadow="md" />
        <Text style={styles.title} numberOfLines={2}>
          {book.title}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export const FeaturedBookCard = memo(FeaturedBookCardComponent);
