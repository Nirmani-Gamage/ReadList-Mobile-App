import { skipToken } from '@reduxjs/toolkit/query';
import { useCallback, useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { ExpandableText } from '../../../components/ExpandableText';
import { FavouriteButton } from '../../../components/FavouriteButton';
import { HeaderActions } from '../../../components/HeaderActions';
import { IconButton } from '../../../components/IconButton';
import { ErrorState } from '../../../components/ScreenState';
import type { FavouritesScreenProps, HomeScreenProps } from '../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import { ShelfSelector } from '../../favourites/components/ShelfSelector';
import { selectIsFavourite, selectShelf, setShelf, toggleFavourite, type Shelf } from '../../favourites/favouritesSlice';
import { recordView } from '../../recent/recentSlice';
import { shareBook } from '../../share/shareBook';
import { useGetAuthorNameQuery, useGetBookByIdQuery } from '../booksApi';
import { BookHero } from '../components/BookHero';
import { DetailsSkeleton } from '../components/DetailsSkeleton';
import { MoreByAuthor } from '../components/MoreByAuthor';
import { SubjectTags } from '../components/SubjectTags';
import { detailsToSummary, UNKNOWN_AUTHOR } from '../mappers';
import { isValidBookId, type BookId } from '../types';

/** Mounted in both the Home and Favourites stacks. */
type BookDetailsScreenProps = HomeScreenProps<'BookDetails'> | FavouritesScreenProps<'BookDetails'>;

/** What the Home and Favourites stacks share for this screen. */
type DetailsStackNavigation = { push: (screen: 'BookDetails', params: { id: BookId }) => void };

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
  const shelf = useAppSelector((state) => selectShelf(state, data?.id ?? id));
  // Wait for the author too, so the saved favourite has the real author name.
  const canToggleFavourite = Boolean(data) && !author.isLoading;
  const authorData = author.data;

  // Record the view once the book and author have loaded, with the same summary the heart
  // saves (data.id is the canonical id after a redirect). Re-runs only when the loaded book
  // or author changes, so one visit records once; invalid-id and error states never get here.
  useEffect(() => {
    if (data && !author.isLoading) {
      dispatch(recordView(detailsToSummary(data, authorData ?? UNKNOWN_AUTHOR)));
    }
  }, [dispatch, data, authorData, author.isLoading]);

  const onToggleFavourite = useCallback(() => {
    if (data) {
      dispatch(toggleFavourite(detailsToSummary(data, authorData ?? UNKNOWN_AUTHOR)));
    }
  }, [dispatch, data, authorData]);

  // Same summary as the heart, so choosing a shelf also saves the book as a favourite.
  const onSelectShelf = useCallback(
    (nextShelf: Shelf) => {
      if (data) {
        dispatch(setShelf({ book: detailsToSummary(data, authorData ?? UNKNOWN_AUTHOR), shelf: nextShelf }));
      }
    },
    [dispatch, data, authorData],
  );

  // push (not navigate) stacks a new details screen, so Back returns to this book.
  // Both stacks declare BookDetails: { id }, but push on the union of their navigation
  // types doesn't resolve, so view it through the shape the two have in common.
  const detailsStack: DetailsStackNavigation = navigation;
  const openAuthorBook = useCallback(
    (bookId: BookId) => detailsStack.push('BookDetails', { id: bookId }),
    [detailsStack],
  );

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
  // Capped so the hero still fits a landscape phone screen.
  const wideCoverWidth = Math.min(width * 0.22, theme.sizes.coverHero + theme.spacing.xl);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        scroll: { flex: 1, backgroundColor: theme.colors.background },
        content: { paddingBottom: theme.spacing.xl },
        body: {
          width: '100%',
          maxWidth: theme.sizes.readableWidth,
          alignSelf: 'center',
          paddingHorizontal: theme.spacing.lg,
          paddingTop: theme.spacing.lg,
          gap: theme.spacing.xl,
        },
        section: { gap: theme.spacing.md },
        sectionTitle: { ...theme.typography.heading, color: theme.colors.text },
        card: {
          padding: theme.spacing.lg,
          borderRadius: theme.radius.lg,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surfaceRaised,
          ...theme.shadow.sm,
        },
        description: { ...theme.typography.body, color: theme.colors.text },
        noDescription: { ...theme.typography.bodyItalic, color: theme.colors.textMuted },
      }),
    [theme],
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
    return <DetailsSkeleton />;
  }

  let authorName = UNKNOWN_AUTHOR;
  if (author.isLoading) {
    authorName = '…';
  } else if (author.data) {
    authorName = author.data;
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content} testID="book-details">
      <BookHero
        coverId={data.coverId}
        title={data.title}
        authorName={authorName}
        authorAccessibilityLabel={author.isLoading ? 'Loading author' : `By ${authorName}`}
        firstPublishDate={data.firstPublishDate}
        subjects={data.subjects}
        wide={wide}
        wideCoverWidth={wideCoverWidth}
        actions={
          <ShelfSelector
            current={shelf}
            onSelect={onSelectShelf}
            disabled={!canToggleFavourite}
            align={wide ? 'start' : 'center'}
          />
        }
      />

      <View style={styles.body}>
        {/* On wide screens the subjects sit in the hero, next to the cover. */}
        {!wide && data.subjects.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Subjects
            </Text>
            <SubjectTags subjects={data.subjects} />
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            About this book
          </Text>
          <View style={styles.card}>
            {data.description ? (
              <ExpandableText style={styles.description} testID="book-details-description">
                {data.description}
              </ExpandableText>
            ) : (
              <Text style={styles.noDescription}>No description available.</Text>
            )}
          </View>
        </View>

        {/* Only once the real author name is known; MoreByAuthor hides itself on errors or no results. */}
        {authorData && authorData !== UNKNOWN_AUTHOR ? (
          <MoreByAuthor
            authorId={data.authorId}
            authorName={authorData}
            currentIds={[id, data.id]}
            onOpen={openAuthorBook}
          />
        ) : null}
      </View>
    </ScrollView>
  );
}
