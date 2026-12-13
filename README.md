# ReadList

A React Native (Expo + TypeScript) app for discovering books from Open Library, saving favourites and sharing a book with a link that opens straight on its details.

**IN3210 Assignment 2 · Index 234036D · Domain: Books & Reading (Open Library) · Twist: Share & deep link · Bonus: Dark mode**

---

## Features

- **Authentication**: login and register forms validated with react-hook-form and Zod, against the DummyJSON auth API. The session token is kept in the iOS Keychain or Android Keystore (expo-secure-store) and restored on launch.
- **Home list**: books from Open Library by subject, with subject chips (Fiction, Fantasy, Science Fiction, Mystery, Romance, History, Science). Includes pull to refresh, loading, error and empty states, and a 2-column layout on wide screens (600 dp and up, for example landscape).
- **Details**: cover, title, author, first published year, subject tags and an expandable description, loaded by work id only.
- **Favourites**: a heart toggle on cards and on Details, a Favourites tab with a count badge, saved on the device and kept after a restart.
- **Share & deep link (twist)**: share a book from Details. The shared link `readlist://book/<id>` opens the app directly on that book.
- **Dark mode (bonus)**: a toggle on Profile (light, dark, or follow the phone), remembered after a restart.

## Setup

### Prerequisites

- Node.js LTS (20 or newer) and npm
- The **Expo Go** app on an Android or iOS phone, on the same Wi-Fi network as the computer (or an Android emulator or iOS simulator)

### Run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

### Demo login

| Username | Password |
| --- | --- |
| `emilys` | `emilyspass` |

**Registration is simulated.** DummyJSON's `/users/add` endpoint answers with a new user, but it does not store it. A newly registered account therefore cannot log in. After registering, the app says so and asks you to sign in with the demo account.

## Scripts

| Command | What it does |
| --- | --- |
| `npm test` | Runs the Jest unit tests (jest-expo preset) |
| `npm run lint` | Runs ESLint (eslint-config-expo) |
| `npm run typecheck` | Runs `tsc --noEmit` in strict mode |

## Screenshots

| Login | Home | Details | Favourites |
| --- | --- | --- | --- |
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![Details](docs/screenshots/details.png) | ![Favourites](docs/screenshots/favourites.png) |

| Share | Deep link | Dark mode |
| --- | --- | --- |
| ![Share](docs/screenshots/share.png) | ![Deep link](docs/screenshots/deeplink.png) | ![Dark mode](docs/screenshots/dark.png) |

## Architecture overview

```
src/
├── components/            Shared, theme-aware UI building blocks
│   ├── Avatar.tsx
│   ├── ExpandableText.tsx
│   ├── FavouriteButton.tsx
│   ├── FormScreen.tsx
│   ├── HeaderActions.tsx
│   ├── IconButton.tsx
│   ├── icons.ts
│   ├── PrimaryButton.tsx
│   ├── ScreenState.tsx
│   ├── TextField.tsx
│   └── TextLink.tsx
├── features/
│   ├── auth/
│   │   ├── __tests__/
│   │   │   └── validation.test.ts
│   │   ├── screens/
│   │   │   ├── authScreenStyles.ts
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   ├── authApi.ts          RTK Query: DummyJSON login / me / register
│   │   ├── authErrors.ts
│   │   ├── authSlice.ts        session state, restoreSession, logout
│   │   ├── secureToken.ts      expo-secure-store wrapper
│   │   └── validation.ts       Zod schemas
│   ├── books/
│   │   ├── __tests__/
│   │   │   └── mappers.test.ts
│   │   ├── components/
│   │   │   ├── BookCard.tsx
│   │   │   ├── BookCover.tsx
│   │   │   ├── SubjectChips.tsx
│   │   │   └── SubjectTags.tsx
│   │   ├── screens/
│   │   │   ├── BookDetailsScreen.tsx
│   │   │   └── BookListScreen.tsx
│   │   ├── booksApi.ts         RTK Query: Open Library subjects / works / authors
│   │   ├── mappers.ts          raw API JSON → app types
│   │   ├── openLibraryTypes.ts raw API shapes
│   │   └── types.ts            app types (BookSummary, BookDetails, BookId)
│   ├── favourites/
│   │   ├── __tests__/
│   │   │   ├── favouritesSlice.test.ts
│   │   │   └── favouritesStorage.test.ts
│   │   ├── components/
│   │   │   └── FavouriteBookCard.tsx
│   │   ├── screens/
│   │   │   └── FavouritesScreen.tsx
│   │   ├── favouritesSlice.ts
│   │   └── favouritesStorage.ts  AsyncStorage load / save
│   ├── settings/
│   │   ├── __tests__/
│   │   │   ├── themeSlice.test.ts
│   │   │   └── themeStorage.test.ts
│   │   ├── components/
│   │   │   └── DarkModeRow.tsx
│   │   ├── screens/
│   │   │   └── ProfileScreen.tsx
│   │   ├── themeSlice.ts
│   │   └── themeStorage.ts       AsyncStorage load / save
│   └── share/
│       ├── __tests__/
│       │   ├── deepLink.test.ts
│       │   └── shareBook.test.ts
│       ├── deepLink.ts           build / parse readlist://book/<id>
│       ├── linkEnvironment.ts    Expo Go vs build link prefixes
│       └── shareBook.ts          native share sheet
├── hooks/
│   └── useListColumns.ts       1 or 2 columns from window width
├── navigation/
│   ├── linking.ts              deep-link config + cold-start initial URL
│   ├── navigationTheme.ts      React Navigation theme from tokens
│   ├── RootNavigator.tsx       Auth stack / Main tabs / Home & Favourites stacks
│   └── types.ts                typed route params
├── store/
│   ├── __tests__/
│   │   └── listeners.test.ts
│   ├── hooks.ts                typed useAppDispatch / useAppSelector
│   ├── listeners.ts            listener middleware: persistence side effects
│   └── store.ts                configureStore
├── theme/
│   ├── __tests__/
│   │   └── tokens.test.ts
│   ├── tokens.ts               colours, spacing, radius, typography, touch target
│   └── useAppTheme.ts          picks light / dark tokens
└── App.tsx                     providers, bootstrap, NavigationContainer
```

Code is grouped **by feature** (`auth`, `books`, `favourites`, `settings`, `share`). Inside each feature, three layers stay in separate files:

- **API calls**: `authApi.ts` and `booksApi.ts` are RTK Query `createApi` definitions. They own the base URLs, the endpoints, caching, and `transformResponse`. Raw Open Library JSON is typed in `openLibraryTypes.ts` and turned into app types by pure functions in `mappers.ts`, so screens never see the raw API shape.
- **State**: Redux slices (`authSlice`, `favouritesSlice`, `themeSlice`) have pure reducers and selectors. Side effects such as saving to storage live only in `store/listeners.ts` (listener middleware). Storage access is wrapped in small modules (`secureToken.ts`, `favouritesStorage.ts`, `themeStorage.ts`).
- **UI**: `screens/` and `components/` read data with RTK Query hooks and `useAppSelector`, and dispatch actions. Every colour, spacing value and font size comes from `useAppTheme()`, so no colour is hard-coded outside `theme/tokens.ts`.

## Libraries

| Library | Used for | Where in the code |
| --- | --- | --- |
| React Navigation (`native`, `native-stack`, `bottom-tabs`) | Auth / Main switch, bottom tabs, stacks, deep-link routing, themed headers and tab bar | `src/navigation/RootNavigator.tsx`, `linking.ts`, `navigationTheme.ts`, `types.ts` |
| Redux Toolkit + RTK Query (`@reduxjs/toolkit`, `react-redux`) | Global state (slices), API fetching and caching, listener middleware | `src/store/`, `src/features/*/*Slice.ts`, `authApi.ts`, `booksApi.ts` |
| `expo-secure-store` | Storing the auth token in the iOS Keychain / Android Keystore | `src/features/auth/secureToken.ts` |
| `@react-native-async-storage/async-storage` | Saving favourites and the theme preference (not the token) | `favouritesStorage.ts`, `themeStorage.ts` |
| `react-hook-form` + `zod` (+ `@hookform/resolvers`) | Login and register forms with schema validation | `src/features/auth/validation.ts`, `LoginScreen.tsx`, `RegisterScreen.tsx` |
| `expo-linking` / `expo-constants` | Building share URLs, reading the launch URL, finding the Expo Go host for `exp://` links | `src/features/share/deepLink.ts`, `linkEnvironment.ts`, `src/navigation/linking.ts` |
| Feather icons (`@expo/vector-icons`) | All icons (tabs, buttons, heart, share, moon, placeholders) | `src/components/icons.ts`, `IconButton.tsx`, `RootNavigator.tsx` and others |
| Jest (`jest-expo`) | Unit tests | `src/**/__tests__/` |

## State management

- **RTK Query** for server data. Books, book details, author names and the auth endpoints are declared once in `createApi`. Loading, error, caching, de-duplication and refetching come built in, so there are no hand-written thunks or `isLoading` flags for server data.
- **Slices** for client state:
  - `auth`: the token, the user and the bootstrap status. `restoreSession` reads the token from SecureStore and checks it with `/auth/me`. `logout` clears the token and resets the API cache.
  - `favourites`: `byId` and `order` (newest first). Actions are `toggleFavourite`, `removeFavourite` and `hydrateFavourites`, with memoised selectors (`createSelector`).
  - `theme`: `preference` is `'system' | 'light' | 'dark'`. Actions are `setThemePreference`, `toggleDarkMode` and `hydrateTheme`.
- **Listener middleware** (`src/store/listeners.ts`) handles persistence, so reducers stay pure:
  - a login saves the token to SecureStore
  - favourite changes save to AsyncStorage (`readlist.favourites.v1`)
  - theme changes save to AsyncStorage (`readlist.theme.v1`)
  - `hydrate*` actions are not matched, so loading saved data never writes it straight back.
- On launch, `App.tsx` runs the session restore, favourites load, theme load and initial-URL read in one `Promise.all` behind a spinner.

## How the twist works (Share & deep link)

- **Link format:** `readlist://book/<id>`, where `<id>` is an Open Library work id, for example `readlist://book/OL45804W`.
- **Scheme:** `app.json` sets `"scheme": "readlist"`, which registers the URL scheme on Android and iOS.
- **Sharing:** the share button on Details calls `shareBook()`. It opens the native share sheet with the message `"<title>" by <author> on ReadList: <link>`. The link is also inside the message text, because Android ignores the separate `url` field.
- **Routing:** `src/navigation/linking.ts` maps `book/:id` to `Main → HomeTab → BookDetails`. It sets `initialRouteName: 'BookList'`, so Back from a deep-linked book goes to Home instead of leaving the app.
- **Details loads by id only.** `BookDetails` receives `{ id }` and fetches everything itself (`getBookById`, then `getAuthorName`). It never relies on data passed from the list, so a link works on a cold start.
- **Invalid ids:** `isValidBookId()` checks the `OL…W` format before any request. A malformed link still opens Details, which shows "This book link isn't valid." A well-formed id that Open Library doesn't know shows the normal error state with Retry.
- **Logged out:** if a link arrives while you are logged out, the Auth stack is shown. `RootNavigator` sets `UNSTABLE_routeNamesChangeBehavior="lastUnhandled"`, so React Navigation remembers the unhandled link and replays it after login, opening the book.
- **Cold start:** React Navigation's default `getInitialURL` gives up after 150 ms, which can drop the launch link on a slow start. `readInitialUrl()` reads `Linking.getInitialURL()` during the bootstrap spinner (with a 3 s timeout), and `App.tsx` passes the result to the `NavigationContainer`.
- **Expo Go vs a real build:**
  - Expo Go cannot register `readlist://`, so it delivers links as `exp://<host>:<port>/--/book/<id>`. `linkEnvironment.ts` detects Expo Go (`isRunningInExpoGo()`) and reads the host from `expo-constants`. It then adds the `exp://<host>/--/` and `exps://<host>/--/` prefixes, and the share link uses that form.
  - A development or release build uses `readlist://book/<id>` only.

### How to test it

- **Expo Go:**
  1. Open a book and tap Share. The message contains an `exp://…/--/book/<id>` link.
  2. Copy the link and open it in Expo Go with **Enter URL** (or tap it in another app). The app opens on that book.
  3. Try it while logged out: after logging in, the book opens.
  4. Try a broken id such as `…/--/book/abc`: Details shows "This book link isn't valid."
- **Release APK:**
  1. Install the APK.
  2. Tap a `readlist://book/OL45804W` link (for example, send it to yourself in a chat app), or run `adb shell am start -a android.intent.action.VIEW -d "readlist://book/OL45804W"`.
  3. The app opens directly on the book, from a cold start as well.

## Key decisions

<!-- REWRITE IN MY OWN WORDS -->

- **RTK Query instead of thunks**
  - Server data comes from `createApi` (`authApi.ts`, `booksApi.ts`).
  - It provides caching, loading and error state, request de-duplication and refetch.
  - There are no hand-written thunks for API data.
  - `createAsyncThunk` is used only for `restoreSession` and `logout`, which combine SecureStore with the API.
- **SecureStore for the token, AsyncStorage for the rest**
  - The token is stored with `expo-secure-store` (Keychain / Keystore) under `readlist.accessToken`.
  - The brief does not accept AsyncStorage or MMKV for the token.
  - Favourites and the theme are not secrets, so they use AsyncStorage (`readlist.favourites.v1`, `readlist.theme.v1`).
- **Feature-based folders**
  - `src/features/{auth,books,favourites,settings,share}`, each holding its own API, slice, storage, screens, components and tests.
  - Shared UI lives in `src/components`; theme, store and navigation are top-level folders.
- **Listener middleware for persistence**
  - Reducers are pure. Storage writes live only in `src/store/listeners.ts`.
  - `hydrate*` actions are not matched, so loading never re-saves.
  - Persistence can be tested through the real store (`listeners.test.ts`).
- **Expo Go prefix fix**
  - Expo Go delivers links as `exp://<host>/--/…`, and `readlist://` alone did not match them.
  - `linkEnvironment.ts` adds `exp://` and `exps://` prefixes only when `isRunningInExpoGo()` is true.
  - `createBookUrl` uses the same helper, so shared links match the prefixes.
- **Favourites kept on logout**
  - Favourites are stored per device, not per account.
  - DummyJSON has no server-side favourites.
  - `logout` clears only the token, the session and the API cache.
- **Token expiry is 24 h**
  - The login request sends `expiresInMins: 1440` (24 h) instead of 60.
  - This keeps the session from expiring during a demo.
  - An expired or invalid token fails `/auth/me` on launch, which clears it and shows Login.
- **Cold-start initial URL**
  - The custom `readInitialUrl()` (3 s timeout) replaces React Navigation's 150 ms default, so the launch link is not dropped.

## Testing

```bash
npm test
```

**163 tests in 10 suites**, all passing.

| Test file | What it covers |
| --- | --- |
| `src/features/auth/__tests__/validation.test.ts` | Zod login and register schemas: required fields, email format, password rules, matching confirmation (9 tests) |
| `src/features/books/__tests__/mappers.test.ts` | Open Library → app mapping: work and author key → id, cover URLs, description cleanup, first-year parsing, `isValidBookId`, subject and details mapping, missing-field fallbacks (41 tests) |
| `src/features/favourites/__tests__/favouritesSlice.test.ts` | Favourites reducer (toggle, remove, hydrate, newest-first order, no duplicates) and memoised selectors (11 tests) |
| `src/features/favourites/__tests__/favouritesStorage.test.ts` | Favourites AsyncStorage round-trip, versioned key, missing data, invalid JSON or wrong shape, cleanup of inconsistent ids, storage errors (12 tests) |
| `src/features/settings/__tests__/themeSlice.test.ts` | Theme reducer: default `'system'`, set, hydrate, `toggleDarkMode` against the phone setting, `resolveIsDark`, `isThemePreference` (27 tests) |
| `src/features/settings/__tests__/themeStorage.test.ts` | Theme AsyncStorage round-trip, versioned key, invalid or missing values fall back to `'system'`, storage errors (10 tests) |
| `src/features/share/__tests__/deepLink.test.ts` | Building and parsing book links in a build and in Expo Go, the linking config matching `readlist://` and `exp://…/--/` URLs to BookDetails, `readInitialUrl` timeout and errors (40 tests) |
| `src/features/share/__tests__/shareBook.test.ts` | The share message (title, author, link) and URL, a dismissed share sheet, a friendly alert when sharing fails, the Expo Go link form (4 tests) |
| `src/store/__tests__/listeners.test.ts` | Listener middleware: theme changes are saved, `hydrateTheme` is not (3 tests) |
| `src/theme/__tests__/tokens.test.ts` | Light and dark themes, touch target ≥ 44, matching palette keys, input-border contrast ≥ 3:1 (6 tests) |

## Release APK

Download the APK from the **GitHub Releases** page of this repository.

It was built with EAS Build using the `preview` profile in `eas.json` (internal distribution, APK):

```bash
eas build -p android --profile preview
```
