import type { LinkingOptions } from '@react-navigation/native';
import * as Linking from 'expo-linking';

import { APP_SCHEME, BOOK_LINK_PATH } from '../features/share/deepLink';
import { getExpoGoPrefixes } from '../features/share/linkEnvironment';
import type { RootStackParamList } from './types';

/**
 * readlist:// always (it also matches readlist:///…); in Expo Go additionally
 * exp://<host>/--/ and exps://<host>/--/, because Expo Go delivers links in that form.
 */
export function getLinkingPrefixes(): string[] {
  return [...getExpoGoPrefixes(), `${APP_SCHEME}://`];
}

/**
 * Maps URLs to screens. readlist://book/OL45804W (or exp://…/--/book/OL45804W in Expo Go)
 * opens Main → HomeTab → BookDetails. BookDetails validates the id itself, so a bad id
 * still lands there and shows "This book link isn't valid." instead of being ignored.
 */
export function createLinkingOptions(): LinkingOptions<RootStackParamList> {
  return { prefixes: getLinkingPrefixes(), config: linkingConfig };
}

const linkingConfig: NonNullable<LinkingOptions<RootStackParamList>['config']> = {
  screens: {
    Main: {
      screens: {
        HomeTab: {
          // BookList sits under a deep-linked BookDetails, so Back goes to Home, not out of the app.
          initialRouteName: 'BookList',
          screens: {
            BookList: 'books',
            BookDetails: `${BOOK_LINK_PATH}/:id`,
          },
        },
        FavouritesTab: 'favourites',
        ProfileTab: 'profile',
      },
    },
    Auth: {
      screens: {
        Login: 'login',
        Register: 'register',
      },
    },
  },
};

/** Built once at startup; the environment (Expo Go or a build) can't change while running. */
export const linking = createLinkingOptions();

const INITIAL_URL_TIMEOUT_MS = 3000;

/**
 * Reads the URL that launched the app. Never rejects; resolves null on timeout.
 *
 * React Navigation's default getInitialURL gives up after 150 ms, and on a slow
 * cold start that can drop the launch link. App.tsx reads it during the bootstrap
 * spinner instead (which waits anyway) and passes it to the container.
 */
export async function readInitialUrl(timeoutMs = INITIAL_URL_TIMEOUT_MS): Promise<string | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Linking.getInitialURL(),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), timeoutMs);
      }),
    ]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
