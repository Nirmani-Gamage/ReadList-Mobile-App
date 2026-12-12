import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { restoreSession } from './features/auth/authSlice';
import { LoginScreen } from './features/auth/screens/LoginScreen';
import { RegisterScreen } from './features/auth/screens/RegisterScreen';
import { WelcomeScreen } from './features/auth/screens/WelcomeScreen';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { store } from './store/store';
import { useAppTheme } from './theme/useAppTheme';

// ---------------------------------------------------------------------------
// TEMPORARY until Phase 3 navigation: local auth switch.
// React Navigation will replace this with auth / app stacks.
// ---------------------------------------------------------------------------
function TemporaryAuthSwitch() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const restoring = useAppSelector((state) => state.auth.restoring);
  const user = useAppSelector((state) => state.auth.user);
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (restoring) {
    return (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}
      >
        <ActivityIndicator color={theme.colors.primary} size="large" accessibilityLabel="Loading" />
      </View>
    );
  }

  if (user) {
    return <WelcomeScreen />;
  }

  return showRegister ? (
    <RegisterScreen onRegistered={() => setShowRegister(false)} onGoToLogin={() => setShowRegister(false)} />
  ) : (
    <LoginScreen onGoToRegister={() => setShowRegister(true)} />
  );
}
// --------------------------- end TEMPORARY ---------------------------------

function ThemedStatusBar() {
  const theme = useAppTheme();
  return <StatusBar style={theme.dark ? 'light' : 'dark'} />;
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <TemporaryAuthSwitch />
        <ThemedStatusBar />
      </SafeAreaProvider>
    </Provider>
  );
}
