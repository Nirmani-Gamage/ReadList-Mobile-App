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

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
])('%s palette input borders', (_name, colors) => {
  it('gives borderStrong at least 3:1 against background and surface (WCAG 1.4.11)', () => {
    expect(contrast(colors.borderStrong, colors.background)).toBeGreaterThanOrEqual(3);
    expect(contrast(colors.borderStrong, colors.surface)).toBeGreaterThanOrEqual(3);
  });
});
