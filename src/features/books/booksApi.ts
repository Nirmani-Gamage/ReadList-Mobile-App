import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { mapSubjectWork } from './mappers';
import type { RawSubjectResponse } from './openLibraryTypes';
import type { BookSummary } from './types';

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://openlibrary.org' }),
  endpoints: (builder) => ({
    getBooksBySubject: builder.query<BookSummary[], string>({
      query: (subject) => ({ url: `/subjects/${encodeURIComponent(subject)}.json`, params: { limit: 20 } }),
      transformResponse: (response: RawSubjectResponse) => response.works.map(mapSubjectWork),
    }),
    // Phase 5: add getBookById (GET /works/{id}.json) for the details screen.
  }),
});

export const { useGetBooksBySubjectQuery } = booksApi;
