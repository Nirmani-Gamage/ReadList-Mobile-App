/** Raw Open Library response shapes. Only the mappers and the API layer import these. */

type RawAuthor = {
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

type RawTextValue = {
  type?: string;
  value: string;
};

type RawWorkAuthorRole = {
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

/** One result of /search.json, limited by `fields=key,title,author_name,cover_i,first_publish_year`. */
export type RawSearchDoc = {
  key?: string;
  title?: string;
  author_name?: string[];
  /** Missing, or 0 / -1, when there is no cover. */
  cover_i?: number | null;
  first_publish_year?: number | null;
};

export type RawSearchResponse = {
  numFound?: number;
  docs?: RawSearchDoc[];
};

/** One entry of /authors/{id}/works.json. Many works have no covers. */
export type RawAuthorWorkEntry = {
  key?: string;
  title?: string;
  /** May contain -1 for a missing cover. */
  covers?: number[] | null;
};

export type RawAuthorWorksResponse = {
  size?: number;
  entries?: RawAuthorWorkEntry[];
};
