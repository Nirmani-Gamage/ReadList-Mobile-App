/** Raw Open Library response shapes. Only the mappers and the API layer import these. */

export type RawAuthor = {
  key?: string;
  name?: string;
};

export type RawSubjectWork = {
  key: string;
  title: string;
  authors?: RawAuthor[];
  cover_id?: number | null;
  first_publish_year?: number | null;
};

export type RawSubjectResponse = {
  key: string;
  name: string;
  work_count: number;
  works: RawSubjectWork[];
};

export type RawTextValue = {
  type?: string;
  value: string;
};

export type RawWorkAuthorRole = {
  author?: { key?: string };
};

export type RawWork = {
  key: string;
  title?: string;
  /** Open Library sends either a plain string or a typed text object. */
  description?: string | RawTextValue;
  subjects?: string[];
  /** May contain -1 for a missing cover. */
  covers?: number[];
  authors?: RawWorkAuthorRole[];
  first_publish_date?: string;
  /** Merged works come back as `{ type: { key: '/type/redirect' }, location: '/works/OL…W' }`. */
  type?: { key?: string };
  location?: string;
};

export type RawAuthorDetails = {
  key?: string;
  name?: string;
  personal_name?: string;
};
