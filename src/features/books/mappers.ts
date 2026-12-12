import type { RawSubjectWork, RawWork } from './openLibraryTypes';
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
