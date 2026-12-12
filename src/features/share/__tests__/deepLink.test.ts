import { getStateFromPath } from '@react-navigation/native';
import * as Linking from 'expo-linking';

import { createLinkingOptions, getLinkingPrefixes, readInitialUrl } from '../../../navigation/linking';
import { buildBookLink, createBookUrl, parseBookLink } from '../deepLink';
import { getExpoGoHost } from '../linkEnvironment';

type FakeEnv = { expoGo: boolean; hostUri?: string; debuggerHost?: string };

// The fake environment lives inside the mock factory: linking.ts builds `linking` at import
// time, which runs before any top-level variable in this file is initialised.
jest.mock('expo', () => {
  const env: { expoGo: boolean; debuggerHost?: string } = { expoGo: false };
  return {
    __env: env,
    isRunningInExpoGo: () => env.expoGo,
    getExpoGoProjectConfig: () => (env.debuggerHost ? { debuggerHost: env.debuggerHost } : null),
  };
});

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: null },
}));

jest.mock('expo-linking', () => ({ getInitialURL: jest.fn() }));

const expoEnv = jest.requireMock<{ __env: { expoGo: boolean; debuggerHost?: string } }>('expo').__env;
const constantsMock = jest.requireMock<{ default: { expoConfig: { hostUri?: string } | null } }>('expo-constants');

type ExtractPathFromURL = (prefixes: string[], url: string) => string | undefined;

// React Navigation's real prefix matcher. It isn't a public export (the package's "exports"
// field blocks deep imports), so it's loaded by relative file path: these tests must use the
// exact matching that failed on the phone, not an imitation of it.
const { extractPathFromURL } = jest.requireActual<{ extractPathFromURL: ExtractPathFromURL }>(
  '../../../../node_modules/@react-navigation/native/lib/module/extractPathFromURL.js',
);

/** What React Navigation does with an incoming URL: match a prefix, then map the path to state. */
function resolveUrl(url: string) {
  const options = createLinkingOptions();
  const linkPath = extractPathFromURL(options.prefixes, url);
  return linkPath === undefined ? undefined : getStateFromPath(linkPath, options.config);
}

function bookDetailsState(id: string) {
  return {
    routes: [
      {
        name: 'Main',
        state: {
          routes: [
            {
              name: 'HomeTab',
              state: { index: 1, routes: [{ name: 'BookList' }, { name: 'BookDetails', params: { id } }] },
            },
          ],
        },
      },
    ],
  };
}

function setEnv(env: FakeEnv) {
  expoEnv.expoGo = env.expoGo;
  expoEnv.debuggerHost = env.debuggerHost;
  constantsMock.default.expoConfig = env.hostUri ? { hostUri: env.hostUri } : null;
}

describe('buildBookLink', () => {
  it('builds the canonical readlist:// link', () => {
    expect(buildBookLink('OL45804W')).toBe('readlist://book/OL45804W');
  });
});

describe('in a development or production build', () => {
  beforeEach(() => setEnv({ expoGo: false }));

  it('only accepts the readlist:// prefix', () => {
    expect(getLinkingPrefixes()).toEqual(['readlist://']);
  });

  it('ignores a dev server host, because the build owns readlist://', () => {
    setEnv({ expoGo: false, hostUri: '192.168.1.5:8081' });
    expect(getExpoGoHost()).toBeNull();
    expect(getLinkingPrefixes()).toEqual(['readlist://']);
  });

  it('shares readlist://book/<id>', () => {
    expect(createBookUrl('OL45804W')).toBe('readlist://book/OL45804W');
  });

  it.each(['readlist://book/OL45804W', 'readlist:///book/OL45804W'])('maps %p to BookDetails', (url) => {
    expect(resolveUrl(url)).toMatchObject(bookDetailsState('OL45804W'));
  });

  it('round-trips its own shared link', () => {
    const url = createBookUrl('OL66554W');
    expect(resolveUrl(url)).toMatchObject(bookDetailsState('OL66554W'));
    expect(parseBookLink(url)).toBe('OL66554W');
  });

  it('does not handle exp:// links outside Expo Go', () => {
    expect(resolveUrl('exp://192.168.1.5:8081/--/book/OL45804W')).toBeUndefined();
  });
});

describe('in Expo Go', () => {
  beforeEach(() => setEnv({ expoGo: true, hostUri: '192.168.1.5:8081' }));

  it('adds exp:// and exps:// prefixes for the dev server host, keeping readlist://', () => {
    expect(getLinkingPrefixes()).toEqual([
      'exp://192.168.1.5:8081/--/',
      'exps://192.168.1.5:8081/--/',
      'readlist://',
    ]);
  });

  it('shares exp://<host>/--/book/<id>', () => {
    expect(createBookUrl('OL45804W')).toBe('exp://192.168.1.5:8081/--/book/OL45804W');
  });

  it('maps the link from the bug report to BookDetails', () => {
    expect(resolveUrl('exp://192.168.1.5:8081/--/book/OL66554W')).toMatchObject(bookDetailsState('OL66554W'));
  });

  it('round-trips its own shared link', () => {
    const url = createBookUrl('OL66554W');
    expect(resolveUrl(url)).toMatchObject(bookDetailsState('OL66554W'));
    expect(parseBookLink(url)).toBe('OL66554W');
  });

  it('still maps readlist:// links', () => {
    expect(resolveUrl('readlist://book/OL45804W')).toMatchObject(bookDetailsState('OL45804W'));
  });

  it('ignores a query string on the link', () => {
    expect(resolveUrl('exp://192.168.1.5:8081/--/book/OL45804W?utm=x')).toMatchObject(bookDetailsState('OL45804W'));
  });

  it('handles exps:// links when started with --tunnel', () => {
    setEnv({ expoGo: true, hostUri: 'abc-anon-8081.exp.direct' });
    expect(resolveUrl('exps://abc-anon-8081.exp.direct/--/book/OL45804W')).toMatchObject(
      bookDetailsState('OL45804W'),
    );
  });

  it('routes an invalid id to BookDetails so the screen can explain it', () => {
    expect(resolveUrl('exp://192.168.1.5:8081/--/book/garbage')).toMatchObject(bookDetailsState('garbage'));
  });

  it('falls back to Expo Go debuggerHost when hostUri is missing', () => {
    setEnv({ expoGo: true, debuggerHost: '10.0.0.7:8081' });
    expect(createBookUrl('OL45804W')).toBe('exp://10.0.0.7:8081/--/book/OL45804W');
  });

  it('falls back to readlist:// when no dev server host is known', () => {
    setEnv({ expoGo: true });
    expect(getLinkingPrefixes()).toEqual(['readlist://']);
    expect(createBookUrl('OL45804W')).toBe('readlist://book/OL45804W');
  });

  it('does not match a link for a different dev server host', () => {
    expect(resolveUrl('exp://192.168.1.99:8081/--/book/OL45804W')).toBeUndefined();
  });
});

describe('parseBookLink', () => {
  it.each([
    'readlist://book/OL45804W',
    'exp://192.168.1.5:8081/--/book/OL45804W',
    'readlist:///book/OL45804W',
    'readlist://book/OL45804W?utm=x',
    'readlist://book/OL45804W#top',
    'readlist://book/OL45804W/',
    'exps://abc-anonymous-8081.exp.direct/--/book/OL45804W',
  ])('accepts %p', (url) => {
    expect(parseBookLink(url)).toBe('OL45804W');
  });

  it.each([
    'readlist://book/garbage',
    'readlist://profile',
    '',
    'https://example.com',
    'https://example.com/book/OL45804W',
    'readlist://book/',
    'readlist://book/OL45804W/extra',
    'readlist://books/OL45804W',
    'readlist://book/%E0%A4%A',
    'exp://192.168.1.5:8081/book/OL45804W',
  ])('rejects %p', (url) => {
    expect(parseBookLink(url)).toBeNull();
  });
});

describe('linking config', () => {
  beforeEach(() => setEnv({ expoGo: false }));

  it('maps the auth paths', () => {
    expect(resolveUrl('readlist://login')).toMatchObject({
      routes: [{ name: 'Auth', state: { routes: [{ name: 'Login' }] } }],
    });
  });
});

describe('readInitialUrl', () => {
  const mockedGetInitialURL = jest.mocked(Linking.getInitialURL);

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns the launch URL', async () => {
    mockedGetInitialURL.mockResolvedValueOnce('readlist://book/OL45804W');
    await expect(readInitialUrl()).resolves.toBe('readlist://book/OL45804W');
  });

  it('returns null if getInitialURL rejects', async () => {
    mockedGetInitialURL.mockRejectedValueOnce(new Error('boom'));
    await expect(readInitialUrl()).resolves.toBeNull();
  });

  it('returns null if getInitialURL never resolves', async () => {
    jest.useFakeTimers();
    mockedGetInitialURL.mockReturnValueOnce(new Promise<string | null>(() => undefined));
    const result = readInitialUrl(1000);
    jest.advanceTimersByTime(1000);
    await expect(result).resolves.toBeNull();
  });
});
