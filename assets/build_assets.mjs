// Build and validate the VoxLy brand assets.
// Requires Node 18+ and `npm install` in this folder (opentype.js, @resvg/resvg-js).
// Text is converted to outlines, so the SVGs render the same without Sora or Manrope installed.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { Resvg } from '@resvg/resvg-js';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SLUG = 'voxly';
const TITLE = 'Voxly';
const TAGLINE = 'AI-powered presentation coach';

// Same tokens as frontend/src/index.css
const hsl = (h, s, l) => {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
};
const PRIMARY = hsl(184, 88, 22);
const ACCENT = hsl(24, 95, 58);
const INK = hsl(208, 27, 17);
const MUTED = hsl(208, 15, 36);
const BG = hsl(28, 47, 96);
const BG_SOFT = hsl(28, 60, 98);
const WHITE = '#FFFFFF';
const BLACK = '#000000';

const sora = opentype.parse(readFileSync(join(ROOT, 'fonts/Sora-SemiBold.ttf')).buffer);
const manrope = opentype.parse(readFileSync(join(ROOT, 'fonts/Manrope-Medium.ttf')).buffer);

// Lucide "mic-vocal" (Mic2) v0.577.0, ISC license: the icon used by frontend/src/ui/Logo.tsx
const MIC = '<path d="m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12"/><path d="M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2-2.072-.356-2.775-3.369-1.5-4.5"/><circle cx="16" cy="7" r="5"/>';

const mic = (x, y, size, color) =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${MIC}</g>`;

// UI proportions: 40px tile, 1rem radius, 19px icon. radius=false gives a full-bleed square.
const tile = (x, y, size, { bg = PRIMARY, fg = WHITE, radius = true } = {}) => {
  const ic = size * 19 / 40;
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}"${radius ? ` rx="${size * 16 / 40}"` : ''} fill="${bg}"/>` +
    mic(x + (size - ic) / 2, y + (size - ic) / 2, ic, fg);
};

const textWidth = (font, str, size) => font.getAdvanceWidth(str, size);
// y is the vertical centre of the capitals; anchor: start | middle
const text = (font, str, x, cy, size, fill, anchor = 'start') => {
  const cap = font.tables.os2.sCapHeight * size / font.unitsPerEm;
  const x0 = anchor === 'middle' ? x - textWidth(font, str, size) / 2 : x;
  return `<path d="${font.getPath(str, x0, cy + cap / 2, size).toPathData(2)}" fill="${fill}"/>`;
};

const background = (w, h, kind) => {
  if (!kind) return '';
  if (kind !== 'brand') return `<rect width="${w}" height="${h}" fill="${kind}"/>`;
  return `<defs><linearGradient id="base" x2="0" y2="1"><stop stop-color="${BG_SOFT}"/><stop offset="1" stop-color="${BG}"/></linearGradient>` +
    `<radialGradient id="warm" cx=".12" cy=".15" r=".45"><stop stop-color="${ACCENT}" stop-opacity=".2"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="cool" cx=".8" cy=".12" r=".5"><stop stop-color="${PRIMARY}" stop-opacity=".2"/><stop offset="1" stop-color="${PRIMARY}" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${w}" height="${h}" fill="url(#base)"/><rect width="${w}" height="${h}" fill="url(#warm)"/><rect width="${w}" height="${h}" fill="url(#cool)"/>`;
};

const svg = (w, h, body, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${background(w, h, bg)}${body}</svg>\n`;

// Horizontal lockup at the UI ratio (tile 40, gap 8, text 20), drawn at tile size t
const lockupH = (x, y, t, color, tileOpts) =>
  tile(x, y, t, tileOpts) + text(sora, TITLE, x + t * 1.2, y + t / 2, t / 2, color);
const lockupHWidth = t => t * 1.2 + textWidth(sora, TITLE, t / 2);

function exports() {
  const files = {};
  const add = (path, w, h, body, bg, png) => { files[path] = { content: svg(w, h, body, bg), png: png ?? [w, h] }; };

  const pad = 50, t = 140;
  const lw = Math.ceil(lockupHWidth(t) + 2 * pad);
  for (const [suffix, bg, color, tileOpts] of [
    ['', 'brand', INK, {}],
    ['-transparent', null, INK, {}],
    ['-dark', INK, WHITE, {}],
    ['-light', null, WHITE, {}],
    ['-monochrome', null, BLACK, { bg: BLACK }],
  ]) add(`lockup/lockup-horizontal${suffix}.svg`, lw, 240, lockupH(pad, 50, t, color, tileOpts), bg, [lw * 2, 480]);

  for (const [suffix, bg, color] of [['', 'brand', INK], ['-transparent', null, INK], ['-dark', INK, WHITE]]) {
    add(`lockup/lockup-vertical${suffix}.svg`, 600, 600, tile(195, 120, 210) + text(sora, TITLE, 300, 448, 96, color, 'middle'), bg, [1200, 1200]);
  }

  add('symbol/symbol.svg', 200, 200, tile(20, 20, 160), null, [1024, 1024]);
  add('symbol/symbol-white.svg', 200, 200, tile(20, 20, 160, { bg: WHITE, fg: PRIMARY }), null, [1024, 1024]);
  add('symbol/symbol-color.svg', 200, 200, mic(25, 25, 150, PRIMARY), null, [1024, 1024]);
  add('symbol/symbol-light.svg', 200, 200, mic(25, 25, 150, WHITE), null, [1024, 1024]);

  const ws = 120, ww = Math.ceil(textWidth(sora, TITLE, ws) + 80);
  for (const [suffix, bg, color] of [['', 'brand', INK], ['-transparent', null, INK], ['-dark', INK, WHITE], ['-light', null, WHITE]]) {
    add(`wordmark/wordmark${suffix}.svg`, ww, 200, text(sora, TITLE, 40, 100, ws, color), bg, [ww * 2, 400]);
  }

  add('favicon/favicon.svg', 200, 200, tile(0, 0, 200), null, [256, 256]);
  add('favicon/safari-pinned-tab.svg', 200, 200, mic(20, 20, 160, BLACK), null, [256, 256]);
  const square = tile(0, 0, 200, { radius: false });
  add('avatar/profile.svg', 200, 200, square, null, [1024, 1024]);
  for (const s of [192, 512]) add(`social/android-chrome-${s}x${s}.svg`, 200, 200, square, null, [s, s]);
  add('social/apple-touch-icon.svg', 200, 200, square, null, [180, 180]);

  let og = lockupH(96, 150, 120, INK);
  og += text(sora, 'Speak with confidence.', 96, 360, 56, INK);
  og += text(manrope, TAGLINE, 96, 440, 34, MUTED);
  og += `<rect x="96" y="500" width="64" height="6" rx="3" fill="${ACCENT}"/>`;
  og += `<circle cx="1010" cy="315" r="250" fill="none" stroke="${PRIMARY}" stroke-opacity=".12" stroke-width="2"/><circle cx="1010" cy="315" r="180" fill="none" stroke="${PRIMARY}" stroke-opacity=".18" stroke-width="2"/>`;
  og += tile(900, 205, 220);
  add('social/opengraph.svg', 1200, 630, og, 'brand');

  let banner = lockupH(96, 110, 120, INK);
  banner += text(manrope, TAGLINE, 96, 300, 30, MUTED);
  banner += `<rect x="96" y="336" width="54" height="5" rx="2.5" fill="${ACCENT}"/>`;
  for (const [r, o] of [[260, '.1'], [200, '.14'], [140, '.2']]) banner += `<circle cx="1330" cy="200" r="${r}" fill="none" stroke="${PRIMARY}" stroke-opacity="${o}" stroke-width="2"/>`;
  banner += tile(1250, 120, 160);
  add(`${SLUG}-banner.svg`, 1600, 400, banner, 'brand');
  add('banner.svg', 1600, 400, banner, 'brand');

  let master = lockupH(60, 60, 150, INK);
  master += `<rect y="300" width="1000" height="270" fill="${INK}"/>` + lockupH(60, 360, 150, WHITE);
  master += tile(60, 680, 200) + tile(320, 720, 140, { bg: WHITE, fg: PRIMARY }) + tile(520, 750, 90) + tile(670, 770, 56);
  master += mic(780, 740, 140, PRIMARY);
  add(`${SLUG}-master.svg`, 1000, 1000, master, 'brand', [2000, 2000]);
  return files;
}

const pngSize = buf => {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
};
const render = (content, [w]) => Buffer.from(new Resvg(content, { fitTo: { mode: 'width', value: w } }).render().asPng());
const ico = png => {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
  header.writeUInt8(0, 6); header.writeUInt8(0, 7); header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14); header.writeUInt32LE(22, 18);
  return Buffer.concat([header, png]);
};

// Files the web app serves from frontend/public
const frontendPairs = project => [
  ['svg/favicon/favicon.svg', 'frontend/public/logo-icon.svg'],
  ['png/symbol/symbol.png', 'frontend/public/logo-icon.png'],
  ['svg/favicon/favicon.ico', 'frontend/public/favicon.ico'],
  ['png/social/apple-touch-icon.png', 'frontend/public/apple-touch-icon.png'],
  ['png/social/opengraph.png', 'frontend/public/opengraph.png'],
  ['svg/lockup/lockup-horizontal-transparent.svg', 'frontend/public/logo.svg'],
  ['png/lockup/lockup-horizontal-transparent.png', 'frontend/public/logo.png'],
  ['svg/lockup/lockup-horizontal-light.svg', 'frontend/public/logo-white.svg'],
].map(([s, d]) => [join(ROOT, s), join(project, d)]);

function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const syncTo = args.flatMap((a, i) => (a === '--sync-to' ? [resolve(args[i + 1])] : []));
  const write = (p, data) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, data); };
  const files = exports();

  for (const [rel, { content, png }] of Object.entries(files)) {
    const src = join(ROOT, 'svg', rel);
    const out = join(ROOT, 'png', rel.replace(/\.svg$/, '.png'));
    if (!check) { write(src, content); write(out, render(content, png)); }
    if (readFileSync(src, 'utf8') !== content) throw new Error(`stale: ${src}`);
    const [w, h] = pngSize(readFileSync(out));
    if (w !== png[0] || h !== png[1]) throw new Error(`size ${w}x${h} != ${png}: ${out}`);
  }

  const icoPath = join(ROOT, 'svg/favicon/favicon.ico');
  const icoData = ico(readFileSync(join(ROOT, 'png/favicon/favicon.png')));
  if (!check) write(icoPath, icoData);
  if (!readFileSync(icoPath).equals(icoData)) throw new Error(`stale: ${icoPath}`);

  for (const project of syncTo) {
    for (const [s, d] of frontendPairs(project)) {
      if (!check) write(d, readFileSync(s));
      if (!existsSync(d) || !readFileSync(s).equals(readFileSync(d))) throw new Error(`out of sync: ${d}`);
    }
  }
  console.log(`${SLUG}: ${Object.keys(files).length} SVG/PNG pairs validated; synced projects=${syncTo.length}; check=${check}`);
}

main();
