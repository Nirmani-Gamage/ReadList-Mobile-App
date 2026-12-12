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
