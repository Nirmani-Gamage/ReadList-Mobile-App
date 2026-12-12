import { EmptyState } from '../../../components/ScreenState';

// TODO Phase 6: list saved favourites from the Redux favourites slice.
export function FavouritesScreen() {
  return <EmptyState icon="heart" title="No favourites yet" message="Books you save will appear here." />;
}
