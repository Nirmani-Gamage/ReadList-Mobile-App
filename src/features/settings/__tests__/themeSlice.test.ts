import reducer, {
  hydrateTheme,
  isThemePreference,
  resolveIsDark,
  selectThemePreference,
  setThemePreference,
  toggleDarkMode,
  type ThemeState,
} from '../themeSlice';

const initial = reducer(undefined, { type: 'unknown' });
const withPreference = (preference: ThemeState['preference']): ThemeState => ({ preference });

describe('themeSlice', () => {
  it("defaults to 'system'", () => {
    expect(initial).toEqual({ preference: 'system' });
    expect(selectThemePreference({ theme: initial })).toBe('system');
  });

  it.each(['light', 'dark', 'system'] as const)('setThemePreference(%p)', (preference) => {
    expect(reducer(initial, setThemePreference(preference)).preference).toBe(preference);
  });

  it('hydrateTheme replaces the preference', () => {
    expect(reducer(initial, hydrateTheme('dark')).preference).toBe('dark');
    expect(reducer(withPreference('dark'), hydrateTheme('light')).preference).toBe('light');
  });

  describe('toggleDarkMode', () => {
    it("goes to 'dark' from 'system' when the phone is light", () => {
      expect(reducer(withPreference('system'), toggleDarkMode({ systemIsDark: false })).preference).toBe('dark');
    });

    it("goes to 'light' from 'system' when the phone is dark", () => {
      expect(reducer(withPreference('system'), toggleDarkMode({ systemIsDark: true })).preference).toBe('light');
    });

    it.each([true, false])("goes from 'dark' to 'light' (systemIsDark: %p)", (systemIsDark) => {
      expect(reducer(withPreference('dark'), toggleDarkMode({ systemIsDark })).preference).toBe('light');
    });

    it.each([true, false])("goes from 'light' to 'dark' (systemIsDark: %p)", (systemIsDark) => {
      expect(reducer(withPreference('light'), toggleDarkMode({ systemIsDark })).preference).toBe('dark');
    });

    it('two toggles flip the shown theme back', () => {
      const once = reducer(withPreference('system'), toggleDarkMode({ systemIsDark: false }));
      const twice = reducer(once, toggleDarkMode({ systemIsDark: false }));
      expect(resolveIsDark(twice.preference, false)).toBe(false);
    });
  });
});

describe('resolveIsDark', () => {
  it.each([
    ['dark', false, true],
    ['dark', true, true],
    ['light', false, false],
    ['light', true, false],
    ['system', false, false],
    ['system', true, true],
  ] as const)('%p with systemIsDark %p is %p', (preference, systemIsDark, expected) => {
    expect(resolveIsDark(preference, systemIsDark)).toBe(expected);
  });
});

describe('isThemePreference', () => {
  it.each(['system', 'light', 'dark'])('accepts %p', (value) => {
    expect(isThemePreference(value)).toBe(true);
  });

  it.each(['', 'Dark', 'auto', null, undefined, 1])('rejects %p', (value) => {
    expect(isThemePreference(value)).toBe(false);
  });
});
