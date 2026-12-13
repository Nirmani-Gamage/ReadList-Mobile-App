import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_400Regular_Italic } from '@expo-google-fonts/inter/400Regular_Italic';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { isLoaded, loadAsync } from 'expo-font';

import { fontFamilies } from './tokens';

// Only the weights the typography tokens use, imported per file to keep the bundle small.
const fontFiles = {
  [fontFamilies.serifSemiBold]: Fraunces_600SemiBold,
  [fontFamilies.serifBold]: Fraunces_700Bold,
  [fontFamilies.sans]: Inter_400Regular,
  [fontFamilies.sansItalic]: Inter_400Regular_Italic,
  [fontFamilies.sansSemiBold]: Inter_600SemiBold,
};

const FONT_TIMEOUT_MS = 8000;

/**
 * Loads the app fonts. Never rejects: resolves false on error or timeout, and the
 * theme then falls back to the system font (see areAppFontsLoaded).
 */
export async function loadAppFonts(timeoutMs = FONT_TIMEOUT_MS): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      loadAsync(fontFiles).then(() => true),
      new Promise<boolean>((resolve) => {
        timer = setTimeout(() => resolve(false), timeoutMs);
      }),
    ]);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/** True once every app font is registered; until then (or after a failure) use system fonts. */
export function areAppFontsLoaded(): boolean {
  return Object.keys(fontFiles).every((family) => isLoaded(family));
}
