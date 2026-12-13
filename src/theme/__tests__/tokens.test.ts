import {
  buildTheme,
  darkColors,
  fontFamilies,
  lightColors,
  systemTypography,
  touchTarget,
  typography,
  withAlpha,
} from '../tokens';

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

  it('uses the custom fonts by default and the system font as the fallback', () => {
    expect(buildTheme(false).typography).toBe(typography);
    expect(buildTheme(true, false).typography).toBe(systemTypography);
  });

  it('gives every custom style a single-weight font family and no fontWeight (Android ignores it)', () => {
    const families: string[] = Object.values(fontFamilies);
    for (const style of Object.values(typography)) {
      expect(families).toContain(style.fontFamily);
      expect(style.fontWeight).toBeUndefined();
    }
  });

  it('keeps the same sizes in the system fallback, with weights instead of families', () => {
    expect(Object.keys(systemTypography).sort()).toEqual(Object.keys(typography).sort());
    for (const [name, style] of Object.entries(systemTypography)) {
      const custom = typography[name as keyof typeof typography];
      expect(style.fontFamily).toBeUndefined();
      expect(style.fontSize).toBe(custom.fontSize);
      expect(style.lineHeight).toBe(custom.lineHeight);
    }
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

describe('cards and shadows', () => {
  it.each([
    ['light', lightColors],
    ['dark', darkColors],
  ])('keeps card text readable on surfaceRaised in the %s palette (AA 4.5:1)', (_name, colors) => {
    for (const color of [colors.text, colors.textMuted, colors.primary]) {
      expect(contrast(color, colors.surfaceRaised)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('uses a subtler shadow in dark mode, where the raised surface separates cards', () => {
    const light = buildTheme(false).shadow;
    const dark = buildTheme(true).shadow;
    expect(dark.sm.elevation).toBeLessThan(light.sm.elevation ?? 0);
    expect(dark.md.elevation).toBeLessThan(light.md.elevation ?? 0);
    expect(darkColors.surfaceRaised).not.toBe(darkColors.surface);
  });
});

describe('withAlpha and soft tints', () => {
  it('appends a two-digit alpha to a token colour', () => {
    expect(withAlpha('#FAF6EE', 0)).toBe('#FAF6EE00');
    expect(withAlpha('#FAF6EE', 1)).toBe('#FAF6EEFF');
    expect(withAlpha('#15120F', 0.5)).toBe('#15120F80');
  });

  it('clamps alpha into 0–1', () => {
    expect(withAlpha('#000000', -1)).toBe('#00000000');
    expect(withAlpha('#000000', 2)).toBe('#000000FF');
  });

  it.each([
    ['light', lightColors],
    ['dark', darkColors],
  ])('keeps primary text readable on primarySoft in the %s palette (AA 4.5:1)', (_name, colors) => {
    expect(contrast(colors.primary, colors.primarySoft)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.text, colors.primarySoft)).toBeGreaterThanOrEqual(4.5);
  });
});
