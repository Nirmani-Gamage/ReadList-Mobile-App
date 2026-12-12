import type { RawSubjectWork } from './openLibraryTypes';
import type { BookId, BookSummary } from './types';

const UNKNOWN_AUTHOR = 'Unknown author';

/** "/works/OL45804W" → "OL45804W" */
export function workKeyToId(key: string): BookId {
  return key.replace(/^\/works\//, '');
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
