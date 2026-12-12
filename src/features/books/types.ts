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

export type CoverSize = 'S' | 'M' | 'L';

export function coverUrl(coverId?: number, size: CoverSize = 'M'): string | undefined {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg` : undefined;
}
