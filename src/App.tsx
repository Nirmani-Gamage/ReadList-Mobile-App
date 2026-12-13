import { NavigationContainer, type LinkingOptions } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { restoreSession } from './features/auth/authSlice';
import { hydrateFavourites } from './features/favourites/favouritesSlice';
import { loadFavourites } from './features/favourites/favouritesStorage';
import { hydrateRecent } from './features/recent/recentSlice';
import { loadRecent } from './features/recent/recentStorage';
import { hydrateTheme } from './features/settings/themeSlice';
import { loadThemePreference } from './features/settings/themeStorage';
import { linking, readInitialUrl } from './navigation/linking';
import { useNavigationTheme } from './navigation/navigationTheme';
import { RootNavigator } from './navigation/RootNavigator';
import type { RootStackParamList } from './navigation/types';
import { useAppDispatch } from './store/hooks';
import { store } from './store/store';
import { loadAppFonts } from './theme/fonts';
import { useAppTheme } from './theme/useAppTheme';

function AppContent() {
  const theme = useAppTheme();
  const navigationTheme = useNavigationTheme();
  const dispatch = useAppDispatch();
  const [boot, setBoot] = useState<{ done: boolean; initialUrl: string | null }>({ done: false, initialUrl: null });

  // Restore the session, load favourites, recently viewed, the theme and the fonts, and
  // read the launch URL in parallel. The spinner stays up until all finish, so the Favourites tab never
  // flashes empty, a saved dark theme never flashes light and text never swaps font.
  // loadAppFonts never rejects: on failure or timeout the system font is used.
  // Until hydrateTheme runs, the preference is 'system', so the spinner follows the phone.
  useEffect(() => {
    let active = true;
    let initialUrl: string | null = null;
    Promise.all([
      dispatch(restoreSession()),
      loadFavourites().then((favourites) => dispatch(hydrateFavourites(favourites))),
      loadRecent().then((books) => dispatch(hydrateRecent(books))),
      loadThemePreference().then((preference) => dispatch(hydrateTheme(preference))),
      loadAppFonts(),
      readInitialUrl().then((url) => {
        initialUrl = url;
      }),
    ]).finally(() => {
      if (active) {
        setBoot({ done: true, initialUrl });
      }
    });
    return () => {
      active = false;
    };
  }, [dispatch]);

  // The container mounts after the spinner, so hand it the launch URL we already
  // read instead of letting it re-read with React Navigation's 150 ms timeout.
  // Links that arrive later (app already running) still come through Linking events.
  const linkingOptions = useMemo<LinkingOptions<RootStackParamList>>(
    () => ({ ...linking, getInitialURL: () => boot.initialUrl }),
    [boot.initialUrl],
  );

  return (
    <>
      {!boot.done ? (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}
        >
          <ActivityIndicator color={theme.colors.primary} size="large" accessibilityLabel="Loading" />
        </View>
      ) : (
        <NavigationContainer theme={navigationTheme} linking={linkingOptions}>
          <RootNavigator />
        </NavigationContainer>
      )}
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
    </>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
}
