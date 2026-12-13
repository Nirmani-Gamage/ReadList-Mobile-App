import { memo, useCallback, useMemo } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';

import { usePressScale } from '../../../hooks/usePressScale';
import { useAppTheme } from '../../../theme/useAppTheme';
import type { BookId, BookSummary } from '../types';
import { BookCover } from './BookCover';

type FeaturedBookCardProps = {
  book: BookSummary;
  onOpen: (id: BookId) => void;
  /** Card and cover width; defaults to theme.sizes.coverFeatured. */
  width?: number;
  testID?: string;
};

/** Cover with a two-line serif title, for horizontal rows (Featured, More by this author). */
function FeaturedBookCardComponent({ book, onOpen, width, testID }: FeaturedBookCardProps) {
  const theme = useAppTheme();
  const { scale, onPressIn, onPressOut } = usePressScale();
  const onPress = useCallback(() => onOpen(book.id), [onOpen, book.id]);
  const cardWidth = width ?? theme.sizes.coverFeatured;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: { width: cardWidth, gap: theme.spacing.sm },
        title: { ...theme.typography.subheading, color: theme.colors.text },
      }),
    [theme, cardWidth],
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
        testID={testID ?? `featured-card-${book.id}`}
      >
        <BookCover coverId={book.coverId} width={cardWidth} size="L" shadow="md" />
        <Text style={styles.title} numberOfLines={2}>
          {book.title}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export const FeaturedBookCard = memo(FeaturedBookCardComponent);
