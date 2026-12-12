/** Open Library work id, e.g. "OL45804W". */
export type BookId = string;

/** App-level book shape for lists. The UI never touches Open Library field names. */
export type BookSummary = {
  id: BookId;
  title: string;
  author: string;
  coverId?: number;
  firstPublishYear?: number;
};

/** App-level book shape for the details screen. */
export type BookDetails = {
  id: BookId;
  title: string;
  description?: string;
  subjects: string[];
  coverId?: number;
  authorId?: string;
  firstPublishDate?: string;
};

export type CoverSize = 'S' | 'M' | 'L';

const BOOK_ID_PATTERN = /^OL\d+W$/;

/** True only for Open Library work ids such as "OL45804W". Guards deep-link input. */
export function isValidBookId(id: string): boolean {
  return BOOK_ID_PATTERN.test(id);
}

export function coverUrl(coverId?: number, size: CoverSize = 'M'): string | undefined {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg` : undefined;
}
