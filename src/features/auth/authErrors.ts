import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error;
}

const CONNECTION_MESSAGE = 'Could not reach the server. Check your internet connection and try again.';

/** Maps an RTK Query error to a message that is safe to show the user. */
export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (isFetchBaseQueryError(error) && (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR')) {
    return CONNECTION_MESSAGE;
  }
  return fallback;
}
