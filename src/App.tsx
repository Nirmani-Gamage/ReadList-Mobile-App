import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { restoreSession } from './features/auth/authSlice';
import { hydrateFavourites } from './features/favourites/favouritesSlice';
import { loadFavourites } from './features/favourites/favouritesStorage';
import { useNavigationTheme } from './navigation/navigationTheme';
import { RootNavigator } from './navigation/RootNavigator';
import { useAppDispatch } from './store/hooks';
import { store } from './store/store';
import { useAppTheme } from './theme/useAppTheme';

function AppContent() {
  const theme = useAppTheme();
  const navigationTheme = useNavigationTheme();
  const dispatch = useAppDispatch();
  const [bootstrapped, setBootstrapped] = useState(false);

  // Restore the session and load favourites in parallel. The spinner stays up
  // until both finish, so the Favourites tab never flashes empty on launch.
  useEffect(() => {
    let active = true;
    Promise.all([
      dispatch(restoreSession()),
      loadFavourites().then((favourites) => dispatch(hydrateFavourites(favourites))),
    ]).finally(() => {
      if (active) {
        setBootstrapped(true);
      }
    });
    return () => {
      active = false;
    };
  }, [dispatch]);

  return (
    <>
      {!bootstrapped ? (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}
        >
          <ActivityIndicator color={theme.colors.primary} size="large" accessibilityLabel="Loading" />
        </View>
      ) : (
        <NavigationContainer theme={navigationTheme}>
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
