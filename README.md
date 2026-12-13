# ReadList

A React Native (Expo + TypeScript) app for discovering books from Open Library, saving favourites and sharing a book with a link that opens straight on its details.

**IN3210 Assignment 2 · Index 234036D · Domain: Books & Reading (Open Library) · Twist: Share & deep link · Bonus: Dark mode**

---

## Features

### Core requirements

- **Authentication**: login and register forms validated with react-hook-form and Zod, against the DummyJSON auth API. The session token is kept in the iOS Keychain or Android Keystore (expo-secure-store), restored on launch, and cleared on logout.
- **Navigation**: React Navigation with an Auth stack (Login, Register) and Main bottom tabs (Home, Favourites, Profile). Home and Favourites each have their own stack with Details. All routes are typed.
- **Home list**: Open Library books by subject (Fiction, Fantasy, Science Fiction, Mystery, Romance, History, Science) with pull-to-refresh. Includes loading (skeleton), error (with Try again) and empty states.
- **Details by id**: the screen receives only `{ id }` and loads the work and its author itself. It shows the cover, title, author, first published year, subjects and an expandable description.
- **Favourites with persistence**: a heart on cards and on Details, a Favourites tab with a count badge, saved in AsyncStorage and kept after a restart and after logout.
- **Design system**: every colour, spacing value, radius, font and shadow comes from theme tokens (`src/theme/tokens.ts`). Text passes WCAG AA contrast in both palettes, and every touch target is at least 48. Icons are Feather only.
- **Responsive**: 1 column on phones and 2 columns from 600 dp wide (tablets, landscape). The Details hero switches to a side-by-side layout.
- **Tooling**: TypeScript strict (no `any`), ESLint (eslint-config-expo) and Jest (jest-expo) unit tests.

### ⭐ Twist: Share & deep link

- **Share** any book from Details with the native share sheet. The message contains a link to the book.
- **`readlist://book/<id>`** opens the app directly on that book's Details (the scheme is registered in `app.json`).
- **Expo Go**: links take the form `exp://<host>/--/book/<id>`. The app detects Expo Go, so shared links and incoming links both work there.
- **Cold start**: a link that launches the app is read during startup with a 3 s timeout, so it isn't lost.
- **Logged out**: a link opened while logged out is remembered and opens the book right after login.
- **Invalid ids**: a malformed link shows "This book link isn't valid." An unknown book shows "We couldn't find this book."

See [How the twist works](#how-the-twist-works-share--deep-link) for details.

### Bonus: Dark mode

- A Dark mode switch on Profile, plus "Use system setting". The choice is saved and restored after a restart.
- The whole app follows it: screens, headers, the tab bar, the status bar, the keyboard and the splash screen. Dark mode uses its own AA-checked palette.

### Extras beyond the brief

- **Custom fonts**: Fraunces (serif) for titles and Inter for body text, loaded during startup. If they fail to load, the system font is used.
- **App icon and splash screen**: generated from the theme colours by `scripts/generate-icons.mjs`, with a dark splash in dark mode.
- **Modern Home**:
  - an in-screen greeting
  - subject pills with icons
  - a "Featured in {subject}" row
  - cards with shadows
  - skeleton loading
- **Details hero**: a blurred cover backdrop fading into the page, the sharp cover overlapping it, and soft subject pills. Details also loads with a skeleton.
- **Debounced search**: search books or authors from Home. It waits 400 ms and needs at least 2 characters, and has its own loading, error and empty states.
- **Reading shelves**: every favourite is on Want to read, Reading or Finished.
  - Choose the shelf on Details.
  - Filter by shelf (with counts) on the Favourites tab.
- **More by this author**: a row of the author's other books on Details. Each opens on top of the current book.
- **Recently viewed**: the last 10 opened books on Home, kept after a restart, with a Clear link.
- **Surprise me**: opens a random book from the current subject, preferring ones you haven't viewed recently.
- **Heart pop animation**: the heart scales up briefly when a book becomes a favourite.
- **Reduce motion**: skeleton pulses, card press scaling, pill fades and the heart pop all turn off when the phone's reduce-motion setting is on.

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
| ![Login](<docs/screenshots/Logging.jpeg>) | ![Home](<docs/screenshots/Home.jpeg>) | ![Details](<docs/screenshots/Details(1).jpeg>) | ![Favourites](<docs/screenshots/Favourites(all).jpeg>) |

| Share | Deep link | Dark mode | Search |
| --- | --- | --- | --- |
| ![Share](<docs/screenshots/Share.jpeg>) | ![Deep link](<docs/screenshots/Deeplink.jpeg>) | ![Dark mode](<docs/screenshots/Dark.jpeg>) | ![Search](<docs/screenshots/Search.jpeg>) |

### More screenshots

Reading shelves on the Favourites tab:

| Want to read | Reading | Finished |
| --- | --- | --- |
| ![Favourites: Want to read](<docs/screenshots/Favourites(want to read).jpeg>) | ![Favourites: Reading](<docs/screenshots/Favourite(reading).jpeg>) | ![Favourites: Finished](<docs/screenshots/Favourite(finished).jpeg>) |

More of Details, and more of dark mode:

| Details (2) | Details (3) | Dark mode (2) | Dark mode (3) |
| --- | --- | --- | --- |
| ![Details (2)](<docs/screenshots/Details(2).jpeg>) | ![Details (3)](<docs/screenshots/Details(3).jpeg>) | ![Dark mode (2)](<docs/screenshots/Dark(1).jpeg>) | ![Dark mode (3)](<docs/screenshots/Dark(2).jpeg>) |

## Architecture overview

```
src/
├── components/                 Shared, theme-aware UI building blocks
│   ├── Avatar.tsx              round picture with optional ring, placeholder icon
│   ├── Card.tsx                rounded raised surface (forms, settings)
│   ├── ExpandableText.tsx      "Read more" / "Show less"
│   ├── FavouriteButton.tsx     heart toggle with pop animation
│   ├── FormScreen.tsx          safe-area, keyboard-aware form layout
│   ├── HeaderActions.tsx
│   ├── IconButton.tsx
│   ├── icons.ts                Feather icon name type
│   ├── PrimaryButton.tsx       primary and danger-outline variants
│   ├── ScreenState.tsx         ErrorState / EmptyState
│   ├── SelectablePill.tsx      pill with cross-fading selected state
│   ├── Skeleton.tsx            pulsing placeholder block
│   ├── TextField.tsx
│   └── TextLink.tsx
├── features/
│   ├── auth/
│   │   ├── __tests__/
│   │   │   └── validation.test.ts
│   │   ├── components/
│   │   │   ├── AuthBrand.tsx
│   │   │   └── DemoHint.tsx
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
│   │   │   ├── mappers.test.ts
│   │   │   └── pickSurpriseBook.test.ts
│   │   ├── components/
│   │   │   ├── BookCard.tsx
│   │   │   ├── BookCover.tsx
│   │   │   ├── BookHero.tsx           Details hero: blurred backdrop + cover
│   │   │   ├── DetailsSkeleton.tsx
│   │   │   ├── FeaturedBookCard.tsx   cover card for horizontal rows
│   │   │   ├── HomeHeader.tsx
│   │   │   ├── HomeSkeleton.tsx
│   │   │   ├── MoreByAuthor.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   ├── SubjectChips.tsx
│   │   │   ├── SubjectTags.tsx
│   │   │   └── SurpriseButton.tsx
│   │   ├── screens/
│   │   │   ├── BookDetailsScreen.tsx
│   │   │   └── BookListScreen.tsx     Home: subjects, featured, search, recent
│   │   ├── booksApi.ts         RTK Query: Open Library subjects / search / works / authors
│   │   ├── bookSummarySchema.ts  Zod schema for stored books
│   │   ├── mappers.ts          raw API JSON → app types (pure, tested)
│   │   ├── openLibraryTypes.ts raw API shapes
│   │   ├── pickSurpriseBook.ts pure random pick (tested)
│   │   └── types.ts            app types (BookSummary, BookDetails, BookId)
│   ├── favourites/
│   │   ├── __tests__/
│   │   │   ├── favouritesSlice.test.ts
│   │   │   └── favouritesStorage.test.ts
│   │   ├── components/
│   │   │   ├── FavouriteBookCard.tsx
│   │   │   ├── ShelfBadge.tsx
│   │   │   ├── ShelfFilterBar.tsx
│   │   │   └── ShelfSelector.tsx
│   │   ├── screens/
│   │   │   └── FavouritesScreen.tsx
│   │   ├── favouritesSlice.ts  favourites + reading shelves
│   │   └── favouritesStorage.ts  AsyncStorage load / save
│   ├── recent/
│   │   ├── __tests__/
│   │   │   ├── recentSlice.test.ts
│   │   │   └── recentStorage.test.ts
│   │   ├── components/
│   │   │   └── RecentlyViewed.tsx
│   │   ├── recentSlice.ts      last 10 viewed books
│   │   └── recentStorage.ts    AsyncStorage load / save
│   ├── settings/
│   │   ├── __tests__/
│   │   │   ├── themeSlice.test.ts
│   │   │   └── themeStorage.test.ts
│   │   ├── components/
│   │   │   └── DarkModeRow.tsx
│   │   ├── screens/
│   │   │   └── ProfileScreen.tsx
│   │   ├── themeSlice.ts
│   │   └── themeStorage.ts     AsyncStorage load / save
│   └── share/
│       ├── __tests__/
│       │   ├── deepLink.test.ts
│       │   └── shareBook.test.ts
│       ├── deepLink.ts         build / parse readlist://book/<id>
│       ├── linkEnvironment.ts  Expo Go vs build link prefixes
│       └── shareBook.ts        native share sheet
├── hooks/
│   ├── __tests__/
│   │   └── useDebouncedValue.test.ts
│   ├── useDebouncedValue.ts    debounce hook + pure createDebouncer
│   ├── useListColumns.ts       1 or 2 columns from window width
│   ├── usePressScale.ts        card press animation
│   └── useReduceMotion.ts      follows the OS reduce-motion setting
├── navigation/
│   ├── linking.ts              deep-link config + cold-start initial URL
│   ├── navigationTheme.ts      React Navigation theme (colours, fonts) from tokens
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
│   ├── fonts.ts                loads Fraunces / Inter, system-font fallback
│   ├── tokens.ts               colours, spacing, radius, typography, shadows, sizes, motion
│   └── useAppTheme.ts          picks light / dark tokens and fonts
└── App.tsx                     providers, bootstrap, NavigationContainer
```

Code is grouped **by feature** (`auth`, `books`, `favourites`, `recent`, `settings`, `share`). Inside each feature, three layers stay in separate files:

- **API calls**: `authApi.ts` and `booksApi.ts` are RTK Query `createApi` definitions. They own the base URLs, the endpoints (subjects, search, work, author, author works), caching and `transformResponse`. Raw Open Library JSON is typed in `openLibraryTypes.ts` and turned into app types by pure, unit-tested functions in `mappers.ts`, so screens never see the raw API shape.
- **State**: Redux slices (`authSlice`, `favouritesSlice`, `recentSlice`, `themeSlice`) have pure reducers and memoised selectors.
  - Side effects such as saving to storage live only in `store/listeners.ts` (listener middleware).
  - Storage access is wrapped in small modules (`secureToken.ts`, `favouritesStorage.ts`, `recentStorage.ts`, `themeStorage.ts`). The AsyncStorage ones validate what they load with Zod.
- **UI**: `screens/` and `components/` read data with RTK Query hooks and `useAppSelector`, and dispatch actions. Every colour, spacing value, font and shadow comes from `useAppTheme()`, so no colour is hard-coded outside `theme/tokens.ts`.
- **Bootstrap**: `App.tsx` runs these in parallel in one `Promise.all` behind a spinner, so no screen flashes empty, light or in the wrong font:
  - restore the session
  - load favourites, recently viewed and the theme
  - load the fonts
  - read the launch URL

## Libraries

| Library | Used for | Where in the code |
| --- | --- | --- |
| React Navigation (`native`, `native-stack`, `bottom-tabs`) | Auth / Main switch, bottom tabs, stacks, deep-link routing, themed headers and tab bar | `src/navigation/RootNavigator.tsx`, `linking.ts`, `navigationTheme.ts`, `types.ts` |
| Redux Toolkit + RTK Query (`@reduxjs/toolkit`, `react-redux`) | Global state (slices), API fetching and caching, listener middleware | `src/store/`, `src/features/*/*Slice.ts`, `authApi.ts`, `booksApi.ts` |
| `expo-secure-store` | Storing the auth token in the iOS Keychain / Android Keystore | `src/features/auth/secureToken.ts` |
| `@react-native-async-storage/async-storage` | Saving favourites (with shelves), recently viewed and the theme preference (not the token) | `favouritesStorage.ts`, `recentStorage.ts`, `themeStorage.ts` |
| `react-hook-form` + `zod` (+ `@hookform/resolvers`) | Login and register forms with schema validation; Zod also validates stored data | `src/features/auth/validation.ts`, `LoginScreen.tsx`, `RegisterScreen.tsx`, `bookSummarySchema.ts`, `*Storage.ts` |
| `expo-linking` | Building share URLs and reading the launch URL | `src/features/share/deepLink.ts`, `src/navigation/linking.ts` |
| `expo-constants` | Finding the Expo Go host for `exp://` links; the app version on Profile | `src/features/share/linkEnvironment.ts`, `src/features/settings/screens/ProfileScreen.tsx` |
| `expo-font` + `@expo-google-fonts/fraunces`, `@expo-google-fonts/inter` | Loading the serif (Fraunces) and sans (Inter) font weights used by the typography tokens | `src/theme/fonts.ts`, `src/theme/tokens.ts`, `src/App.tsx` |
| `expo-splash-screen` | Native splash screen (light and dark), configured as a config plugin | `app.json` (`plugins`), images in `assets/` |
| `expo-linear-gradient` | The gradient that fades the blurred cover into the page on Details | `src/features/books/components/BookHero.tsx` |
| Feather icons (`@expo/vector-icons`) | All icons (tabs, buttons, heart, share, shelves, subjects, placeholders) | `src/components/icons.ts`, `IconButton.tsx`, `RootNavigator.tsx` and others |
| `sharp` (dev only) | Rendering the app icon, adaptive icon and splash PNGs from an SVG | `scripts/generate-icons.mjs` |
| Jest (`jest-expo`) | Unit tests | `src/**/__tests__/` |

## State management

- **RTK Query** for server data. Subject lists, search, book details, author names, author works and the auth endpoints are declared once in `createApi`. Loading, error, caching, de-duplication and refetching come built in, so there are no hand-written thunks or `isLoading` flags for server data.
- **Slices** for client state:
  - `auth`: the token, the user and the bootstrap status. `restoreSession` reads the token from SecureStore and checks it with `/auth/me`. `logout` clears the token and resets the API cache.
  - `favourites`:
    - State: `byId`, `order` (newest first) and `shelfById` (`'want' | 'reading' | 'finished'`).
    - Actions: `toggleFavourite`, `removeFavourite`, `setShelf` and `hydrateFavourites`.
    - Memoised selectors: the list, by shelf, and shelf counts.
  - `recent`: the last 10 viewed books, newest first. Actions are `recordView`, `clearRecent` and `hydrateRecent`.
  - `theme`: `preference` is `'system' | 'light' | 'dark'`. Actions are `setThemePreference`, `toggleDarkMode` and `hydrateTheme`.
- **Listener middleware** (`src/store/listeners.ts`) handles persistence, so reducers stay pure:
  - a login saves the token to SecureStore
  - favourite and shelf changes save to AsyncStorage (`readlist.favourites.v1`)
  - recently viewed changes save to AsyncStorage (`readlist.recent.v1`)
  - theme changes save to AsyncStorage (`readlist.theme.v1`)
  - `hydrate*` actions are not matched, so loading saved data never writes it straight back.
- On launch, `App.tsx` runs the session restore, the favourites / recently viewed / theme loads, font loading and the initial-URL read in one `Promise.all` behind a spinner.

## How the twist works (Share & deep link)

- **Link format:** `readlist://book/<id>`, where `<id>` is an Open Library work id, for example `readlist://book/OL45804W`.
- **Scheme:** `app.json` sets `"scheme": "readlist"`, which registers the URL scheme on Android and iOS.
- **Sharing:** the share button on Details calls `shareBook()`. It opens the native share sheet with the message `"<title>" by <author> on ReadList: <link>`. The link is also inside the message text, because Android ignores the separate `url` field.
- **Routing:** `src/navigation/linking.ts` maps `book/:id` to `Main → HomeTab → BookDetails`. It sets `initialRouteName: 'BookList'`, so Back from a deep-linked book goes to Home instead of leaving the app.
- **Details loads by id only.** `BookDetails` receives `{ id }` and fetches everything itself (`getBookById`, then `getAuthorName`). It never relies on data passed from the list, so a link works on a cold start.
- **Invalid ids:** `isValidBookId()` checks the `OL…W` format before any request. A malformed link still opens Details, which shows "This book link isn't valid." with no retry. A well-formed id that Open Library doesn't know (404) shows "We couldn't find this book.". A network error shows the error state with Try again.
- **Logged out:** if a link arrives while you are logged out, the Auth stack is shown. `RootNavigator` sets `UNSTABLE_routeNamesChangeBehavior="lastUnhandled"`, so React Navigation remembers the unhandled link and replays it after login, opening the book.
- **Cold start:** React Navigation's default `getInitialURL` gives up after 150 ms, which can drop the launch link on a slow start. `readInitialUrl()` reads `Linking.getInitialURL()` during the bootstrap spinner (with a 3 s timeout), in the same `Promise.all` as the session, favourites, recently viewed, theme and fonts. `App.tsx` then passes the result to the `NavigationContainer`.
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

1. RTK Query for API Calls
I chose RTK Query to handle API requests instead of using Redux Thunks. It provides built-in loading and error states, caching, and refetching, which makes API handling easier. It also helps avoid writing extra code for managing API request states.

2. SecureStore and AsyncStorage
I used Expo SecureStore to store the authentication token because it contains sensitive information and needs secure storage (it is encrypted with the iOS Keychain / Android Keystore). I used AsyncStorage for non-sensitive data such as favourites, reading shelves, recently viewed books, and theme preferences. This separation improves the security of the application.

3. Feature-Based Folder Structure
I organized the project using a feature-based folder structure, such as auth, books, favourites, recent, settings, and share. This keeps related files together and makes the project easier to maintain, understand, and extend. I also used Redux listener middleware to handle storage operations because reducers should remain pure.

4. Deep Linking
I implemented deep linking to allow users to open a specific book directly using a URL. The scheme readlist is registered in app.json, and the linking config maps readlist://book/<id> to the Book Details screen. The Details screen only receives the id and loads the book itself. I also handled invalid book IDs, cold starts, and links opened while logged out. At first, links opened the Home screen instead of the book in Expo Go. I added temporary logging and saw that the link arrived as exp://…/--/book/<id>, which didn't match the readlist:// prefix, so I fixed it by also accepting the Expo Go prefix during development.

5. Debounced Search
I implemented debounced search with a 400 ms delay and a minimum of two characters before making an API request. This prevents unnecessary API calls while users are typing and improves the search experience. I also tested the debounce logic using fake timers.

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
- **Debounced search**
  - Search waits 400 ms after the last keystroke and needs at least 2 characters, so the API isn't called on every keystroke.
  - The timing logic is in a pure `createDebouncer` (`src/hooks/useDebouncedValue.ts`) that is unit-tested with fake timers.
- **Reading shelves in the same storage key**
  - Shelves are stored inside the existing `readlist.favourites.v1` data as an optional `shelfById`.
  - Loading is backward compatible: favourites saved before shelves existed (or with an unknown shelf) default to "Want to read".
- **`navigation.push` for "More by this author"**
  - Opening one of the author's books pushes a new Details screen, so Back returns to the previous book.
- **Injectable random for Surprise me**
  - `pickSurpriseBook(list, recentIds, random = Math.random)` takes the random function as a parameter, so tests can pass fixed values and check the exact pick.
- **Skeletons instead of spinners**
  - Home, search results, Details and "More by this author" show skeleton placeholders while loading.
  - The skeleton pulse (and the other animations) stop when the phone's reduce-motion setting is on (`useReduceMotion`).

## Testing

```bash
npm test
```

**252 tests in 14 suites**, all passing.

| Test file | What it covers | Tests |
| --- | --- | --- |
| `src/features/auth/__tests__/validation.test.ts` | Zod login and register schemas: required fields, trimming, username characters, email format, password rules, matching confirmation | 9 |
| `src/features/books/__tests__/mappers.test.ts` | Open Library → app mapping: work and author key → id, cover URLs, description cleanup, first-year parsing, `isValidBookId`, subject and details mapping; search docs (`mapSearchDoc`, filtering, duplicates); author works (`mapAuthorWork`, `selectMoreByAuthor`: excluding the current book, duplicate ids and titles, covers first, cap) | 70 |
| `src/features/books/__tests__/pickSurpriseBook.test.ts` | Surprise me with an injected random function: empty list, prefers unseen books, exact picks for given values, falls back to the whole list, array or set input, a random of 1 stays in range | 7 |
| `src/features/favourites/__tests__/favouritesSlice.test.ts` | Favourites reducer (toggle, remove, hydrate, newest first, no duplicates), reading shelves (default "want", `setShelf`, adding a non-favourite, clearing on unfavourite or remove), selectors (by shelf, counts, memoisation) | 21 |
| `src/features/favourites/__tests__/favouritesStorage.test.ts` | Favourites AsyncStorage round-trip, versioned key, missing data, invalid JSON or wrong shape, inconsistent ids, storage errors; shelves: round-trip, old data without shelves → "want", unknown shelf → "want", orphan shelf entries dropped | 18 |
| `src/features/recent/__tests__/recentSlice.test.ts` | Recently viewed: newest first, re-view moves to the front and updates the summary, cap at 10, clear, hydrate, selectors | 7 |
| `src/features/recent/__tests__/recentStorage.test.ts` | Recently viewed AsyncStorage round-trip, missing data, invalid JSON, wrong shapes, invalid items dropped, duplicates removed, cap at 10, storage errors | 11 |
| `src/features/settings/__tests__/themeSlice.test.ts` | Theme reducer: default `'system'`, set, hydrate, `toggleDarkMode` against the phone setting, `resolveIsDark`, `isThemePreference` | 27 |
| `src/features/settings/__tests__/themeStorage.test.ts` | Theme AsyncStorage round-trip, versioned key, invalid or missing values fall back to `'system'`, storage errors | 10 |
| `src/features/share/__tests__/deepLink.test.ts` | Building and parsing book links in a build and in Expo Go, the linking config matching `readlist://` and `exp://…/--/` URLs to BookDetails, `readInitialUrl` timeout and errors | 40 |
| `src/features/share/__tests__/shareBook.test.ts` | The share message (title, author, link) and URL, a dismissed share sheet, a friendly alert when sharing fails, the Expo Go link form | 4 |
| `src/hooks/__tests__/useDebouncedValue.test.ts` | `createDebouncer` (the timing behind `useDebouncedValue`) with fake timers: settles only after the delay, restarts on quick changes, settles again later, cancel drops a pending value | 4 |
| `src/store/__tests__/listeners.test.ts` | Listener middleware with the real store: theme, favourites (`setShelf`) and recently viewed are saved; `hydrate*` actions are not | 8 |
| `src/theme/__tests__/tokens.test.ts` | Light and dark themes, touch target ≥ 44, matching palette keys, font families and system-font fallback, input-border contrast ≥ 3:1, card text contrast on `surfaceRaised`, subtler dark shadows, `withAlpha`, `primarySoft` contrast | 16 |

## Release APK

Download the APK from the **GitHub Releases** page of this repository.

It was built with EAS Build using the `preview` profile in `eas.json` (internal distribution, APK):

```bash
eas build -p android --profile preview
```
