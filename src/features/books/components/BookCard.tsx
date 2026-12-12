import { Feather } from '@expo/vector-icons';
import { memo, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import type { AppTheme } from '../../../theme/tokens';
import { useAppTheme } from '../../../theme/useAppTheme';
import { coverUrl, type BookSummary } from '../types';

type BookCardProps = {
  book: BookSummary;
  onPress: () => void;
  isFavourite?: boolean;
  onToggleFavourite?: () => void;
  style?: StyleProp<ViewStyle>;
};

const COVER_ASPECT_RATIO = 2 / 3;

function makeStyles(theme: AppTheme) {
  const coverWidth = theme.spacing.xl * 2;
  return StyleSheet.create({
    card: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
      minHeight: theme.touchTarget,
      padding: theme.spacing.sm,
      borderRadius: theme.radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    pressed: { opacity: 0.8 },
    cover: {
      width: coverWidth,
      aspectRatio: COVER_ASPECT_RATIO,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.border,
    },
    coverPlaceholder: { alignItems: 'center', justifyContent: 'center' },
    info: { flex: 1, gap: theme.spacing.xs },
    title: { ...theme.typography.heading, color: theme.colors.text },
    author: { ...theme.typography.body, color: theme.colors.textMuted },
    year: { ...theme.typography.caption, color: theme.colors.textMuted },
    favouriteButton: {
      width: theme.touchTarget,
      height: theme.touchTarget,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'flex-start',
    },
  });
}

function BookCardComponent({ book, onPress, isFavourite = false, onToggleFavourite, style }: BookCardProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [coverFailed, setCoverFailed] = useState(false);
  const uri = coverUrl(book.coverId);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${book.title} by ${book.author}`}
      accessibilityHint="Opens book details"
      testID={`book-card-${book.id}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
    >
      {uri && !coverFailed ? (
        <Image
          source={{ uri }}
          style={styles.cover}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
          onError={() => setCoverFailed(true)}
        />
      ) : (
        <View style={[styles.cover, styles.coverPlaceholder]} testID="cover-placeholder">
          <Feather name="book" size={theme.spacing.lg} color={theme.colors.textMuted} />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {book.title}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          {book.author}
        </Text>
        {book.firstPublishYear ? <Text style={styles.year}>First published {book.firstPublishYear}</Text> : null}
      </View>

      {onToggleFavourite ? (
        <Pressable
          onPress={onToggleFavourite}
          accessibilityRole="button"
          accessibilityLabel={isFavourite ? `Remove ${book.title} from favourites` : `Add ${book.title} to favourites`}
          accessibilityState={{ selected: isFavourite }}
          style={styles.favouriteButton}
          testID={`favourite-toggle-${book.id}`}
        >
          <Feather
            name="heart"
            size={theme.typography.title.fontSize}
            color={isFavourite ? theme.colors.favourite : theme.colors.textMuted}
          />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

export const BookCard = memo(BookCardComponent);
