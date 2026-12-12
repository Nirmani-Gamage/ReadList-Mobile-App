import { buildTheme, darkColors, lightColors, touchTarget } from '../tokens';

describe('theme tokens', () => {
  it('builds a light theme with lightColors', () => {
    const theme = buildTheme(false);
    expect(theme.dark).toBe(false);
    expect(theme.colors).toBe(lightColors);
  });

  it('builds a dark theme with darkColors', () => {
    const theme = buildTheme(true);
    expect(theme.dark).toBe(true);
    expect(theme.colors).toBe(darkColors);
  });

  it('keeps the touch target at least 44', () => {
    expect(touchTarget).toBeGreaterThanOrEqual(44);
    expect(buildTheme(false).touchTarget).toBeGreaterThanOrEqual(44);
  });

  it('gives light and dark palettes exactly the same keys', () => {
    expect(Object.keys(darkColors).sort()).toEqual(Object.keys(lightColors).sort());
  });
});
