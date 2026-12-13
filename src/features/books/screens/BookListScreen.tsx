import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, ErrorState } from '../../../components/ScreenState';
import { useListColumns } from '../../../hooks/useListColumns';
import type { HomeScreenProps } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { useAppTheme } from '../../../theme/useAppTheme';
import { FavouriteBookCard } from '../../favourites/components/FavouriteBookCard';
import { useGetBooksBySubjectQuery } from '../booksApi';
import { FeaturedBookCard } from '../components/FeaturedBookCard';
import { CardListSkeleton, FeaturedSkeleton } from '../components/HomeSkeleton';
import { HomeHeader } from '../components/HomeHeader';
import { getSubjectLabel, SubjectChips, type SubjectSlug } from '../components/SubjectChips';
import type { BookId, BookSummary } from '../types';

const FEATURED_COUNT = 5;
const NO_BOOKS: BookSummary[] = [];

export function BookListScreen({ navigation }: HomeScreenProps<'BookList'>) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { numColumns, contentContainerStyle, columnWrapperStyle, itemStyle } = useListColumns();
  const [subject, setSubject] = useState<SubjectSlug>('fiction');
  const firstName = useAppSelector((state) => state.auth.user?.firstName);

  // currentData is only set for the *current* subject, so a new chip never shows the old list.
  const { currentData, isFetching, isError, refetch } = useGetBooksBySubjectQuery(subject);

  const showError = isError && !isFetching;
  const showSkeleton = !showError && !currentData;
  const books = showError ? NO_BOOKS : (currentData ?? NO_BOOKS);
  // Featured is a slice of the same query result: no extra request.
  const featured = useMemo(() => books.slice(0, FEATURED_COUNT), [books]);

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
        <HomeHeader firstName={firstName} />
        <SubjectChips selected={subject} onSelect={setSubject} style={styles.bleed} />
        {showSkeleton ? <FeaturedSkeleton /> : null}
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
    [styles, firstName, subject, showSkeleton, featured, renderFeatured],
  );

  let listEmpty;
  if (showError) {
    listEmpty = <ErrorState onRetry={onRetry} />;
  } else if (showSkeleton) {
    listEmpty = <CardListSkeleton />;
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
        refreshControl={
          <RefreshControl
            // Only a pull-to-refresh of a list that is already showing; first loads use the skeleton.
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
