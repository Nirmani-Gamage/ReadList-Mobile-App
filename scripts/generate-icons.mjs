// Dev-only: regenerates the app icon, Android adaptive icon and splash images.
//   node scripts/generate-icons.mjs
// Colours are read from src/theme/tokens.ts so the artwork stays in step with the theme.
import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const asset = (name) => `${root}assets/${name}`;

async function readPalette(name) {
  const source = await readFile(`${root}src/theme/tokens.ts`, 'utf8');
  const block = source.match(new RegExp(`export const ${name}: ColorTokens = \\{([^}]*)\\}`));
  if (!block) throw new Error(`${name} not found in tokens.ts`);
  const pick = (key) => {
    const match = block[1].match(new RegExp(`\\b${key}: '(#[0-9A-Fa-f]{6})'`));
    if (!match) throw new Error(`${name}.${key} not found in tokens.ts`);
    return match[1];
  };
  return { background: pick('background'), primary: pick('primary') };
}

// An open book with a bookmark ribbon, drawn in a 200 x 160 box.
const ART_W = 200;
const ART_H = 160;

function artwork({ ink, paper }) {
  const lines = paper
    ? `<g fill="none" stroke="${paper}" stroke-width="5" stroke-linecap="round">
        <path d="M30 50 C50 46 70 47 86 53" /><path d="M30 72 C50 68 70 69 86 75" /><path d="M30 94 C50 90 70 91 86 97" />
        <path d="M114 53 C130 47 150 46 170 50" /><path d="M114 75 C130 69 150 68 170 72" />
      </g>`
    : '';
  const ribbonEdge = paper ? `stroke="${paper}" stroke-width="5" stroke-linejoin="round"` : '';
  return `
    <path fill="${ink}" d="M96 28 C76 15 44 11 12 18 L12 136 C44 129 76 132 96 145 Z" />
    <path fill="${ink}" d="M104 28 C124 15 156 11 188 18 L188 136 C156 129 124 132 104 145 Z" />
    ${lines}
    <path fill="${ink}" ${ribbonEdge} d="M138 14 L162 14 L162 158 L150 146 L138 158 Z" />`;
}

/** size: canvas px; artWidth: share of the canvas the artwork spans; background: hex or null for transparent. */
function svg({ size, artWidth, background, ink, paper }) {
  const scale = (size * artWidth) / ART_W;
  const x = (size - ART_W * scale) / 2;
  const y = (size - ART_H * scale) / 2;
  const bg = background ? `<rect width="${size}" height="${size}" fill="${background}" />` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    ${bg}<g transform="translate(${x} ${y}) scale(${scale})">${artwork({ ink, paper })}</g></svg>`;
}

async function render(name, options) {
  await sharp(Buffer.from(svg(options))).png().toFile(asset(name));
  console.log(`wrote assets/${name}`);
}

const light = await readPalette('lightColors');
const dark = await readPalette('darkColors');

await render('icon.png', { size: 1024, artWidth: 0.62, background: light.background, ink: light.primary, paper: light.background });
// Adaptive icon: launchers mask to the central ~66% circle, so the artwork stays well inside it.
await render('android-icon-foreground.png', { size: 1024, artWidth: 0.5, background: null, ink: light.primary, paper: light.background });
await render('android-icon-background.png', { size: 1024, artWidth: 0, background: light.background, ink: 'none', paper: null });
await render('android-icon-monochrome.png', { size: 1024, artWidth: 0.5, background: null, ink: '#FFFFFF', paper: null });
await render('splash-icon.png', { size: 1024, artWidth: 0.9, background: null, ink: light.primary, paper: light.background });
await render('splash-icon-dark.png', { size: 1024, artWidth: 0.9, background: null, ink: dark.primary, paper: dark.background });
await render('favicon.png', { size: 48, artWidth: 0.8, background: light.background, ink: light.primary, paper: light.background });
