import { skipToken } from '@reduxjs/toolkit/query';
import { useCallback, useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { ExpandableText } from '../../../components/ExpandableText';
import { FavouriteButton } from '../../../components/FavouriteButton';
import { HeaderActions } from '../../../components/HeaderActions';
import { IconButton } from '../../../components/IconButton';
import { ErrorState, LoadingState } from '../../../components/ScreenState';
import type { FavouritesScreenProps, HomeScreenProps } from '../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import { selectIsFavourite, toggleFavourite } from '../../favourites/favouritesSlice';
import { shareBook } from '../../share/shareBook';
import { useGetAuthorNameQuery, useGetBookByIdQuery } from '../booksApi';
import { BookCover } from '../components/BookCover';
import { SubjectTags } from '../components/SubjectTags';
import { detailsToSummary, UNKNOWN_AUTHOR } from '../mappers';
import { isValidBookId } from '../types';

/** Mounted in both the Home and Favourites stacks. */
type BookDetailsScreenProps = HomeScreenProps<'BookDetails'> | FavouritesScreenProps<'BookDetails'>;

const WIDE_BREAKPOINT = 600;

function isNotFound(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'status' in error && error.status === 404;
}

// Loads everything from the id alone, so it also works from a deep link with an empty cache.
export function BookDetailsScreen({ route, navigation }: BookDetailsScreenProps) {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const { id } = route.params;
  const valid = isValidBookId(id);

  const { data, error, isError, isFetching, refetch } = useGetBookByIdQuery(id, { skip: !valid });
  const author = useGetAuthorNameQuery(data?.authorId ?? skipToken);

  const title = data?.title;
  useEffect(() => {
    if (title) {
      navigation.setOptions({ title });
    }
  }, [navigation, title]);

  const dispatch = useAppDispatch();
  // data.id can differ from the route id when Open Library redirected a merged work.
  const isFavourite = useAppSelector((state) => selectIsFavourite(state, data?.id ?? id));
  // Wait for the author too, so the saved favourite has the real author name.
  const canToggleFavourite = Boolean(data) && !author.isLoading;
  const authorData = author.data;

  const onToggleFavourite = useCallback(() => {
    if (data) {
      dispatch(toggleFavourite(detailsToSummary(data, authorData ?? UNKNOWN_AUTHOR)));
    }
  }, [dispatch, data, authorData]);

  const onShare = useCallback(() => {
    if (data) {
      void shareBook({ id: data.id, title: data.title, author: authorData ?? UNKNOWN_AUTHOR });
    }
  }, [data, authorData]);

  useEffect(() => {
    if (!valid) {
      return;
    }
    navigation.setOptions({
      headerRight: () => (
        <HeaderActions>
          <IconButton
            icon="share-2"
            accessibilityLabel={`Share ${title ?? 'this book'}`}
            onPress={onShare}
            disabled={!canToggleFavourite}
            testID="details-share"
          />
          <FavouriteButton
            isFavourite={isFavourite}
            onPress={onToggleFavourite}
            title={title ?? 'this book'}
            disabled={!canToggleFavourite}
            testID="details-favourite-toggle"
          />
        </HeaderActions>
      ),
    });
  }, [navigation, valid, isFavourite, onToggleFavourite, onShare, title, canToggleFavourite]);

  const wide = width >= WIDE_BREAKPOINT;
  const coverWidth = wide ? Math.min(width * 0.32, theme.spacing.xl * 10) : Math.min(width * 0.55, theme.spacing.xl * 8);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { flex: 1, backgroundColor: theme.colors.background },
        content: { padding: theme.spacing.lg, gap: theme.spacing.lg },
        header: { flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'flex-start' : 'center', gap: theme.spacing.lg },
        info: { flex: wide ? 1 : undefined, alignSelf: wide ? 'auto' : 'stretch', gap: theme.spacing.sm },
        title: { ...theme.typography.title, color: theme.colors.text },
        author: { ...theme.typography.body, color: theme.colors.textMuted },
        published: { ...theme.typography.caption, color: theme.colors.textMuted },
        sectionTitle: { ...theme.typography.heading, color: theme.colors.text, marginBottom: theme.spacing.sm },
        description: { ...theme.typography.body, color: theme.colors.text },
        noDescription: { ...theme.typography.body, color: theme.colors.textMuted, fontStyle: 'italic' },
      }),
    [theme, wide],
  );

  if (!valid) {
    return <ErrorState message="This book link isn't valid." />;
  }

  if (isError && !isFetching) {
    return isNotFound(error) ? (
      <ErrorState message="We couldn't find this book." />
    ) : (
      <ErrorState message="Couldn't load this book. Check your connection and try again." onRetry={() => refetch()} />
    );
  }

  if (!data) {
    return <LoadingState />;
  }

  let authorName = UNKNOWN_AUTHOR;
  if (author.isLoading) {
    authorName = '…';
  } else if (author.data) {
    authorName = author.data;
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} testID="book-details">
      <View style={styles.header}>
        <BookCover coverId={data.coverId} width={coverWidth} size="L" testID="book-details-cover" />
        <View style={styles.info}>
          <Text style={styles.title} accessibilityRole="header" testID="book-details-title">
            {data.title}
          </Text>
          <Text style={styles.author} accessibilityLabel={author.isLoading ? 'Loading author' : `By ${authorName}`}>
            {authorName}
          </Text>
          {data.firstPublishDate ? <Text style={styles.published}>First published {data.firstPublishDate}</Text> : null}
          <SubjectTags subjects={data.subjects} />
        </View>
      </View>

      <View>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          About this book
        </Text>
        {data.description ? (
          <ExpandableText style={styles.description} testID="book-details-description">
            {data.description}
          </ExpandableText>
        ) : (
          <Text style={styles.noDescription}>No description available.</Text>
        )}
      </View>
    </ScrollView>
  );
}
