import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

import type { BookSummary } from '../books/types';
import type { FavouritesState } from './favouritesSlice';

// Favourites aren't secret, so AsyncStorage is fine here. The auth token stays in SecureStore.
const STORAGE_KEY = 'readlist.favourites.v1';

const bookSummarySchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  author: z.string(),
  coverId: z.number().optional(),
  firstPublishYear: z.number().optional(),
});

const storedFavouritesSchema = z.object({
  byId: z.record(z.string(), bookSummarySchema),
  order: z.array(z.string()),
});

function emptyState(): FavouritesState {
  return { byId: {}, order: [] };
}

/** Keeps byId and order consistent: no orphan or duplicate ids, nothing hidden outside order. */
function normalise(stored: z.infer<typeof storedFavouritesSchema>): FavouritesState {
  const byId: Record<string, BookSummary> = {};
  const order: string[] = [];
  for (const id of stored.order) {
    const book = stored.byId[id];
    if (book && book.id === id && !byId[id]) {
      byId[id] = book;
      order.push(id);
    }
  }
  return { byId, order };
}

export async function saveFavourites(state: FavouritesState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/** Never throws: missing, corrupted or wrongly shaped data gives the empty state. */
export async function loadFavourites(): Promise<FavouritesState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return emptyState();
    }
    const parsed = storedFavouritesSchema.safeParse(JSON.parse(raw));
    return parsed.success ? normalise(parsed.data) : emptyState();
  } catch {
    return emptyState();
  }
}

