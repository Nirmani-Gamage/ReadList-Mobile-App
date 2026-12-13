import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

import { bookSummarySchema } from '../books/bookSummarySchema';
import type { BookSummary } from '../books/types';
import { MAX_RECENT } from './recentSlice';

// Not secret, so AsyncStorage is fine (the auth token stays in SecureStore).
const STORAGE_KEY = 'readlist.recent.v1';

/**
 * Keeps valid items only, first occurrence of each id, newest first, at most MAX_RECENT.
 * An invalid item is skipped rather than discarding the whole list.
 */
export function normaliseRecent(value: unknown): BookSummary[] {
  const parsed = z.array(z.unknown()).safeParse(value);
  if (!parsed.success) {
    return [];
  }
  const seen = new Set<string>();
  const books: BookSummary[] = [];
  for (const item of parsed.data) {
    const book = bookSummarySchema.safeParse(item);
    if (book.success && !seen.has(book.data.id)) {
      seen.add(book.data.id);
      books.push(book.data);
    }
    if (books.length === MAX_RECENT) {
      break;
    }
  }
  return books;
}

export async function saveRecent(books: BookSummary[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

/** Never throws: missing, corrupted or wrongly shaped data gives []. */
export async function loadRecent(): Promise<BookSummary[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? normaliseRecent(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}
