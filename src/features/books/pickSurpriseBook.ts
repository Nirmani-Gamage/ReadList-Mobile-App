import type { BookId, BookSummary } from './types';

/**
 * Picks a random book, preferring ones not in `recentIds`; if every book was viewed
 * recently, picks from the whole list. Returns null for an empty list.
 * `random` is injectable (returns 0 <= n < 1) so the choice is testable.
 */
export function pickSurpriseBook(
  list: readonly BookSummary[],
  recentIds: ReadonlySet<BookId> | readonly BookId[],
  random: () => number = Math.random,
): BookSummary | null {
  const seen: ReadonlySet<BookId> = recentIds instanceof Set ? recentIds : new Set(recentIds);
  const unseen = list.filter((book) => !seen.has(book.id));
  const pool = unseen.length > 0 ? unseen : list;
  if (pool.length === 0) {
    return null;
  }
  // Clamped, so a random() of exactly 1 (or a bad stub) can't index past the end.
  const index = Math.min(pool.length - 1, Math.max(0, Math.floor(random() * pool.length)));
  return pool[index];
}
