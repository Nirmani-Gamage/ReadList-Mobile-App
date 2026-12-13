import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { mapSearchResponse, mapSubjectWork, mapWork, UNKNOWN_AUTHOR, workKeyToId } from './mappers';
import type { RawAuthorDetails, RawSearchResponse, RawSubjectResponse, RawWork } from './openLibraryTypes';
import type { BookDetails, BookId, BookSummary } from './types';

const SEARCH_FIELDS = 'key,title,author_name,cover_i,first_publish_year';
const SEARCH_LIMIT = 20;

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://openlibrary.org' }),
  endpoints: (builder) => ({
    getBooksBySubject: builder.query<BookSummary[], string>({
      query: (subject) => ({ url: `/subjects/${encodeURIComponent(subject)}.json`, params: { limit: 20 } }),
      transformResponse: (response: RawSubjectResponse) => response.works.map(mapSubjectWork),
    }),
    searchBooks: builder.query<BookSummary[], string>({
      // fetchBaseQuery URL-encodes params, so the query text is sent safely.
      query: (text) => ({
        url: '/search.json',
        params: { q: text, fields: SEARCH_FIELDS, limit: SEARCH_LIMIT },
      }),
      transformResponse: (response: RawSearchResponse) => mapSearchResponse(response),
    }),
    getBookById: builder.query<BookDetails, BookId>({
      // queryFn instead of query + transformResponse so a merged work's redirect
      // record can be followed once to the work it now points to.
      async queryFn(id, _api, _extraOptions, baseQuery) {
        const result = await baseQuery(`/works/${encodeURIComponent(id)}.json`);
        if (result.error) {
          return { error: result.error };
        }

        let work = result.data as RawWork;
        if (work.type?.key === '/type/redirect' && work.location) {
          const redirected = await baseQuery(`/works/${encodeURIComponent(workKeyToId(work.location))}.json`);
          if (redirected.error) {
            return { error: redirected.error };
          }
          work = redirected.data as RawWork;
        }

        return { data: mapWork(work) };
      },
    }),
    getAuthorName: builder.query<string, string>({
      query: (authorId) => `/authors/${encodeURIComponent(authorId)}.json`,
      transformResponse: (response: RawAuthorDetails) => response.name?.trim() || UNKNOWN_AUTHOR,
    }),
  }),
});

export const { useGetBooksBySubjectQuery, useSearchBooksQuery, useGetBookByIdQuery, useGetAuthorNameQuery } =
  booksApi;
