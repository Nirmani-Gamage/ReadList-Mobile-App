import * as SecureStore from 'expo-secure-store';

/*
 * Why SecureStore and not AsyncStorage:
 * AsyncStorage writes plain, unencrypted text to the app's sandbox, which can be
 * read on rooted/jailbroken devices or from unencrypted backups. expo-secure-store
 * encrypts values with the iOS Keychain and the Android Keystore, which is the
 * platform-recommended place for credentials such as an access token.
 */
const TOKEN_KEY = 'readlist.accessToken';

export function saveToken(token: string): Promise<void> {
  return SecureStore.setItemAsync(TOKEN_KEY, token);
}

export function loadToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export function clearToken(): Promise<void> {
  return SecureStore.deleteItemAsync(TOKEN_KEY);
}
