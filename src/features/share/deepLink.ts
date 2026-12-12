/*
 * Book links
 * ----------
 * Canonical format: readlist://book/<OpenLibraryWorkId>, e.g. readlist://book/OL45804W
 * ("readlist" is the scheme in app.json).
 *
 * Expo Go vs a real build (see linkEnvironment.ts):
 * - In a development or production build the app owns the readlist:// scheme,
 *   so the shared link is readlist://book/OL45804W.
 * - Expo Go can't register custom schemes, so the shared link is
 *   exp://<metro-host>/--/book/OL45804W, which opens this project inside Expo Go.
 * We share createBookUrl(), so a shared link always opens the build the sender is running.
 */
import { isValidBookId, type BookId } from '../books/types';
import { getExpoGoLinkBase } from './linkEnvironment';

export const APP_SCHEME = 'readlist';
export const BOOK_LINK_PATH = 'book';

/** Canonical, build-independent link (used in docs and tests). */
export function buildBookLink(id: BookId): string {
  return `${APP_SCHEME}://${BOOK_LINK_PATH}/${id}`;
}

/** The link we actually share: exp://<host>/--/book/<id> in Expo Go, readlist://book/<id> in a build. */
export function createBookUrl(id: BookId): string {
  const expoGoBase = getExpoGoLinkBase();
  return expoGoBase ? `${expoGoBase}${BOOK_LINK_PATH}/${id}` : buildBookLink(id);
}

const APP_SCHEME_PATTERN = new RegExp(`^${APP_SCHEME}://(.*)$`, 'i');
// exp://192.168.1.5:8081/--/book/OL45804W (Expo Go); exps:// for tunnels.
const EXPO_GO_PATTERN = /^exps?:\/\/[^/]+\/--\/(.*)$/i;

function extractPath(url: string): string | undefined {
  const withoutQuery = url.trim().split(/[?#]/)[0];
  return APP_SCHEME_PATTERN.exec(withoutQuery)?.[1] ?? EXPO_GO_PATTERN.exec(withoutQuery)?.[1];
}

/**
 * Returns the book id from a book link, or null if the URL isn't a valid book link.
 * Accepts readlist://book/X, readlist:///book/X and exp://host/--/book/X;
 * query strings and fragments are ignored.
 */
export function parseBookLink(url: string): BookId | null {
  const path = extractPath(url);
  if (path === undefined) {
    return null;
  }

  const segments = path.split('/').filter(Boolean);
  if (segments.length !== 2 || segments[0] !== BOOK_LINK_PATH) {
    return null;
  }

  let id: string;
  try {
    id = decodeURIComponent(segments[1]);
  } catch {
    return null;
  }
  return isValidBookId(id) ? id : null;
}
