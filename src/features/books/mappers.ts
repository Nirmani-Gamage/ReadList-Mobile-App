import type {
  RawAuthorWorkEntry,
  RawSearchDoc,
  RawSearchResponse,
  RawSubjectWork,
  RawWork,
} from './openLibraryTypes';
import type { BookDetails, BookId, BookSummary } from './types';

export const UNKNOWN_AUTHOR = 'Unknown author';
const MAX_SUBJECTS = 8;

/** "/works/OL45804W" → "OL45804W" */
export function workKeyToId(key: string): BookId {
  return key.replace(/^\/works\//, '');
}

/** "/authors/OL23919A" → "OL23919A" */
export function authorKeyToId(key: string): string {
  return key.replace(/^\/authors\//, '');
}

export function mapSubjectWork(raw: RawSubjectWork): BookSummary {
  return {
    id: workKeyToId(raw.key),
    title: raw.title,
    author: raw.authors?.[0]?.name?.trim() || UNKNOWN_AUTHOR,
    coverId: raw.cover_id ?? undefined,
    firstPublishYear: raw.first_publish_year ?? undefined,
  };
}

const WORK_KEY = /^\/works\/[^/\s]+$/;

/** A search doc we can show and open: a /works/ key and a non-empty title. */
export type MappableSearchDoc = RawSearchDoc & { key: string; title: string };

export function isMappableSearchDoc(doc: RawSearchDoc): doc is MappableSearchDoc {
  return typeof doc.key === 'string' && WORK_KEY.test(doc.key) && Boolean(doc.title?.trim());
}

export function mapSearchDoc(doc: MappableSearchDoc): BookSummary {
  return {
    id: workKeyToId(doc.key),
    title: doc.title.trim(),
    author: doc.author_name?.find((name) => name.trim())?.trim() || UNKNOWN_AUTHOR,
    coverId: doc.cover_i && doc.cover_i > 0 ? doc.cover_i : undefined,
    firstPublishYear: doc.first_publish_year ?? undefined,
  };
}

/** Keeps only openable works (see isMappableSearchDoc), maps them, and drops duplicate ids. */
export function mapSearchResponse(response: RawSearchResponse): BookSummary[] {
  const seen = new Set<BookId>();
  const books: BookSummary[] = [];
  for (const doc of response.docs ?? []) {
    if (!isMappableSearchDoc(doc)) {
      continue;
    }
    const book = mapSearchDoc(doc);
    if (!seen.has(book.id)) {
      seen.add(book.id);
      books.push(book);
    }
  }
  return books;
}

/** An author-works entry we can show and open: a /works/ key and a non-empty title. */
export type MappableAuthorWork = RawAuthorWorkEntry & { key: string; title: string };

export function isMappableAuthorWork(entry: RawAuthorWorkEntry): entry is MappableAuthorWork {
  return typeof entry.key === 'string' && WORK_KEY.test(entry.key) && Boolean(entry.title?.trim());
}

/** The author's name comes from the details screen: entries only carry author keys. */
export function mapAuthorWork(entry: MappableAuthorWork, authorName: string): BookSummary {
  return {
    id: workKeyToId(entry.key),
    title: entry.title.trim(),
    author: authorName,
    coverId: entry.covers?.find((cover) => cover > 0),
  };
}

/**
 * The "More by this author" row: openable works only, without the book being viewed
 * (pass both the route id and the loaded id, since a redirect can change it), without
 * duplicate ids or titles (Open Library often lists one title as several works), books
 * with covers first (otherwise in API order), at most `max`.
 */
export function selectMoreByAuthor(
  entries: readonly RawAuthorWorkEntry[],
  authorName: string,
  currentIds: readonly BookId[],
  max = 10,
): BookSummary[] {
  const excluded = new Set(currentIds);
  const seenTitles = new Set<string>();
  const books: BookSummary[] = [];
  for (const entry of entries) {
    if (!isMappableAuthorWork(entry)) {
      continue;
    }
    const book = mapAuthorWork(entry, authorName);
    const titleKey = book.title.toLocaleLowerCase();
    if (excluded.has(book.id) || seenTitles.has(titleKey)) {
      continue;
    }
    excluded.add(book.id);
    seenTitles.add(titleKey);
    books.push(book);
  }
  const withCovers = books.filter((book) => book.coverId !== undefined);
  const withoutCovers = books.filter((book) => book.coverId === undefined);
  return [...withCovers, ...withoutCovers].slice(0, max);
}

/**
 * Turns Open Library's markdown-ish description into plain text:
 * drops everything after a horizontal rule (usually "Contains"/source link lists),
 * unwraps [text](url) links, removes reference links and bold markers.
 */
export function cleanDescription(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*-{3,}\s*(?:\n|$)/)[0]
    .replace(/\(\s*\[[^\]]*\]\[\d+\]\s*\)/g, '') // ([source][1])
    .replace(/^\s*\[\d+\]:\s*\S+.*$/gm, '') // [1]: https://…
    .replace(/\[([^\]]+)\]\((?:[^()]|\([^)]*\))*\)/g, '$1') // [text](url)
    .replace(/\\([[\]])/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function normaliseDescription(description: RawWork['description']): string | undefined {
  const text = typeof description === 'string' ? description : description?.value;
  if (!text) {
    return undefined;
  }
  return cleanDescription(text) || undefined;
}

/** First standalone 4-digit year in a free-form date ("1853", "June 1, 1970", "c1999"), if any. */
export function parseFirstYear(date?: string): number | undefined {
  const match = date?.match(/(?:^|\D)(\d{4})(?!\d)/);
  return match ? Number(match[1]) : undefined;
}

/** The list-sized summary saved as a favourite from the details screen. */
export function detailsToSummary(details: BookDetails, author: string): BookSummary {
  return {
    id: details.id,
    title: details.title,
    author,
    coverId: details.coverId,
    firstPublishYear: parseFirstYear(details.firstPublishDate),
  };
}

export function mapWork(raw: RawWork): BookDetails {
  const authorKey = raw.authors?.[0]?.author?.key;
  return {
    id: workKeyToId(raw.key),
    title: raw.title?.trim() || 'Untitled',
    description: normaliseDescription(raw.description),
    subjects: (raw.subjects ?? []).slice(0, MAX_SUBJECTS),
    coverId: raw.covers?.find((cover) => cover > 0),
    authorId: authorKey ? authorKeyToId(authorKey) : undefined,
    firstPublishDate: raw.first_publish_date?.trim() || undefined,
  };
}
