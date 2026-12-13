import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type { RootState } from '../../store/store';
import type { RegisterForm } from './validation';

export type AuthUser = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
};

export type LoginResponse = AuthUser & {
  accessToken: string;
  refreshToken: string;
};

export type LoginRequest = {
  username: string;
  password: string;
};

export type RegisterRequest = Omit<RegisterForm, 'confirmPassword'>;

export type RegisterResponse = RegisterRequest & { id: number };

/** Keeps only the fields the app uses (and never the tokens). */
export function toAuthUser(source: AuthUser): AuthUser {
  const { id, username, email, firstName, lastName, image } = source;
  return { id, username, email, firstName, lastName, image };
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://dummyjson.com',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        // 24 h, so a session doesn't expire in the middle of a demo.
        body: { ...credentials, expiresInMins: 1440 },
      }),
    }),
    me: builder.query<AuthUser, void>({
      query: () => '/auth/me',
      transformResponse: (response: AuthUser) => toAuthUser(response),
    }),
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (body) => ({ url: '/users/add', method: 'POST', body }),
    }),
  }),
});

export const { useLoginMutation, useLazyMeQuery, useRegisterMutation } = authApi;
