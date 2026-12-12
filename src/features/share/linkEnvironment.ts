/*
 * Where links can point, depending on how the app is running.
 *
 * - Development / production build: the app owns the readlist:// scheme (app.json).
 * - Expo Go: it can't register readlist://, so links must be exp://<dev-server-host>/--/<path>,
 *   which Expo Go routes into this project. In this Expo SDK Linking.createURL() returns
 *   readlist:// even inside Expo Go, so we build the Expo Go form ourselves.
 *
 * Expo Go is detected with isRunningInExpoGo() rather than
 * Constants.executionEnvironment === StoreClient, because StoreClient is also true for
 * development builds made with expo-dev-client, which own readlist:// and can't open exp://.
 */
import { getExpoGoProjectConfig, isRunningInExpoGo } from 'expo';
import Constants from 'expo-constants';

/** Dev server host such as "192.168.1.5:8081" when running in Expo Go; otherwise null. */
export function getExpoGoHost(): string | null {
  if (!isRunningInExpoGo()) {
    return null;
  }
  // expoConfig.hostUri is set by @expo/cli during development; debuggerHost is Expo Go's fallback.
  const host = Constants.expoConfig?.hostUri ?? getExpoGoProjectConfig()?.debuggerHost;
  return host ? host.replace(/\/+$/, '') : null;
}

/** Base for shareable links in Expo Go, e.g. "exp://192.168.1.5:8081/--/"; otherwise null. */
export function getExpoGoLinkBase(): string | null {
  const host = getExpoGoHost();
  return host ? `exp://${host}/--/` : null;
}

/** Prefixes React Navigation must accept in Expo Go (exps:// covers `expo start --tunnel`). */
export function getExpoGoPrefixes(): string[] {
  const host = getExpoGoHost();
  return host ? [`exp://${host}/--/`, `exps://${host}/--/`] : [];
}
