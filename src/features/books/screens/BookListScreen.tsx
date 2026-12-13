import { skipToken } from '@reduxjs/toolkit/query';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, ErrorState } from '../../../components/ScreenState';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useListColumns } from '../../../hooks/useListColumns';
import type { HomeScreenProps } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import { FavouriteBookCard } from '../../favourites/components/FavouriteBookCard';
import { RecentlyViewed } from '../../recent/components/RecentlyViewed';
import { selectRecentIds } from '../../recent/recentSlice';
import { useGetBooksBySubjectQuery, useSearchBooksQuery } from '../booksApi';
import { FeaturedBookCard } from '../components/FeaturedBookCard';
import { CardListSkeleton, FeaturedSkeleton } from '../components/HomeSkeleton';
import { HomeHeader } from '../components/HomeHeader';
import { SearchBar } from '../components/SearchBar';
import { SurpriseButton } from '../components/SurpriseButton';
import { pickSurpriseBook } from '../pickSurpriseBook';
import { getSubjectLabel, SubjectChips, type SubjectSlug } from '../components/SubjectChips';
import type { BookId, BookSummary } from '../types';

const FEATURED_COUNT = 5;
const SEARCH_DEBOUNCE_MS = 400;
const MIN_SEARCH_LENGTH = 2;
const NO_BOOKS: BookSummary[] = [];

export function BookListScreen({ navigation }: HomeScreenProps<'BookList'>) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { numColumns, contentContainerStyle, columnWrapperStyle, itemStyle } = useListColumns();
  const [subject, setSubject] = useState<SubjectSlug>('fiction');
  const firstName = useAppSelector((state) => state.auth.user?.firstName);

  const [query, setQuery] = useState('');
  const trimmedQuery = query.trim();
  const debouncedQuery = useDebouncedValue(trimmedQuery, SEARCH_DEBOUNCE_MS);
  // Both must qualify: clearing the box returns to Home at once instead of after the debounce.
  const searching = trimmedQuery.length >= MIN_SEARCH_LENGTH && debouncedQuery.length >= MIN_SEARCH_LENGTH;

  // currentData is only set for the *current* argument, so a new chip or a new search
  // never flashes the previous results. The subject list stays cached while searching.
  const subjectResult = useGetBooksBySubjectQuery(subject);
  const searchResult = useSearchBooksQuery(searching ? debouncedQuery : skipToken);
  const { currentData, isFetching, isError, refetch } = searching ? searchResult : subjectResult;

  const showError = isError && !isFetching;
  const showSkeleton = !showError && !currentData;
  const books = showError ? NO_BOOKS : (currentData ?? NO_BOOKS);
  // Featured is a slice of the same subject result: no extra request. Hidden while searching.
  const featured = useMemo(() => (searching ? NO_BOOKS : books.slice(0, FEATURED_COUNT)), [books, searching]);

  const clearSearch = useCallback(() => setQuery(''), []);

  // Surprise me draws from the current subject's list (not search results), preferring
  // books not viewed recently. Disabled while that list is loading, failing or empty.
  const recentIds = useAppSelector(selectRecentIds);
  const subjectBooks = subjectResult.currentData;
  const canSurprise = !searching && !subjectResult.isError && (subjectBooks?.length ?? 0) > 0;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        screen: { flex: 1, paddingTop: insets.top, backgroundColor: theme.colors.background },
        header: { gap: theme.spacing.lg },
        // Horizontal rows run edge to edge; their content restores the page padding.
        bleed: { marginHorizontal: -theme.spacing.md },
        section: { gap: theme.spacing.md },
        sectionTitle: { ...theme.typography.heading, color: theme.colors.text },
        // Bottom padding leaves room for the cover shadows inside the clipped row.
        featuredContent: {
          gap: theme.spacing.md,
          paddingHorizontal: theme.spacing.md,
          paddingBottom: theme.spacing.sm,
        },
      }),
    [theme, insets.top],
  );

  const openBook = useCallback((id: BookId) => navigation.navigate('BookDetails', { id }), [navigation]);

  const surprise = useCallback(() => {
    const book = pickSurpriseBook(subjectBooks ?? NO_BOOKS, recentIds);
    if (book) {
      openBook(book.id);
    }
  }, [subjectBooks, recentIds, openBook]);

  // Stable: favourite state is read inside each FavouriteBookCard, so toggling a heart
  // neither recreates renderItem nor re-renders the other cards.
  const renderItem = useCallback<ListRenderItem<BookSummary>>(
    ({ item }) => <FavouriteBookCard book={item} onOpen={openBook} style={itemStyle} />,
    [openBook, itemStyle],
  );

  const renderFeatured = useCallback<ListRenderItem<BookSummary>>(
    ({ item }) => <FeaturedBookCard book={item} onOpen={openBook} />,
    [openBook],
  );

  const onRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  // An element (not a component), so the header is not remounted on every render.
  const listHeader = useMemo(
    () => (
      <View style={styles.header}>
        <HomeHeader firstName={firstName} action={<SurpriseButton onPress={surprise} disabled={!canSurprise} />}>
          <SearchBar value={query} onChangeText={setQuery} onClear={clearSearch} />
        </HomeHeader>
        {searching ? null : <RecentlyViewed onOpen={openBook} pagePadding={theme.spacing.md} />}
        {searching ? (
          <Text style={styles.sectionTitle} accessibilityRole="header" testID="search-results-heading">
            Results for “{debouncedQuery}”
          </Text>
        ) : (
          <SubjectChips selected={subject} onSelect={setSubject} style={styles.bleed} />
        )}
        {showSkeleton && !searching ? <FeaturedSkeleton /> : null}
        {featured.length > 0 ? (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                Featured in {getSubjectLabel(subject)}
              </Text>
              <FlatList
                horizontal
                data={featured}
                keyExtractor={(book) => book.id}
                renderItem={renderFeatured}
                showsHorizontalScrollIndicator={false}
                style={styles.bleed}
                contentContainerStyle={styles.featuredContent}
                testID="featured-list"
              />
            </View>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              All books
            </Text>
          </>
        ) : null}
      </View>
    ),
    [
      styles,
      theme.spacing.md,
      firstName,
      surprise,
      canSurprise,
      query,
      clearSearch,
      searching,
      openBook,
      debouncedQuery,
      subject,
      showSkeleton,
      featured,
      renderFeatured,
    ],
  );

  let listEmpty;
  if (showError) {
    listEmpty = <ErrorState onRetry={onRetry} />;
  } else if (showSkeleton) {
    listEmpty = <CardListSkeleton />;
  } else if (searching) {
    listEmpty = <EmptyState icon="search" message={`No books match “${debouncedQuery}”`} />;
  } else {
    listEmpty = <EmptyState icon="search" message="No books found for this subject." />;
  }

  return (
    <View style={styles.screen}>
      <FlatList
        key={numColumns}
        data={books}
        numColumns={numColumns}
        keyExtractor={(book) => book.id}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        contentContainerStyle={contentContainerStyle}
        columnWrapperStyle={columnWrapperStyle}
        // Taps reach results and the clear button while the keyboard is open.
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            // Refreshes whichever list is showing (search results or the subject); first loads use the skeleton.
            refreshing={isFetching && currentData !== undefined}
            onRefresh={onRetry}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
            progressBackgroundColor={theme.colors.surface}
          />
        }
        testID="book-list"
      />
    </View>
  );
}
