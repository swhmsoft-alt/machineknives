// scripts/prepare-logo.mjs
// ─────────────────────────────────────────────────────────────────────────────
// Prepares the approved brand artwork for the site.
//
// Source of truth: public/logo/custommachineknives_Iogo.png (the approved
// artwork, used verbatim). That file is a screenshot of the design sheet and
// therefore carries a thin black+white frame around the edges. This script
// removes ONLY that frame — the logo pixels themselves are never redrawn,
// recoloured or re-typed.
//
// Output: src/assets/brand/logo.png — the artwork, cropped to its alpha
// bounds, so Astro can optimise it and emit responsive sizes.
//
// Usage: node scripts/prepare-logo.mjs
// ─────────────────────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'public', 'logo', 'custommachineknives_Iogo.png');
const BRAND_DIR = path.join(ROOT, 'src', 'assets', 'brand');
const FAV_DIR = path.join(ROOT, 'src', 'assets', 'favicons');
const PUBLIC_FAV_DIR = path.join(ROOT, 'public', 'favicons');

if (!fs.existsSync(SRC)) {
  console.error(`[logo] source not found: ${path.relative(ROOT, SRC)}`);
  process.exit(1);
}

fs.mkdirSync(BRAND_DIR, { recursive: true });
fs.mkdirSync(FAV_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_FAV_DIR, { recursive: true });

// ── 1. Trim the screenshot frame ────────────────────────────────────────────
// Detect the artwork bounds: ignore the thin black frame and the white
// anti-aliased edge that the source screenshot carries around the artwork.
const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
let minX = info.width;
let minY = info.height;
let maxX = -1;
let maxY = -1;
for (let y = 0; y < info.height; y++) {
  for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * info.channels;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 8) continue;
    const isFrame = (r < 12 && g < 12 && b < 12) || (r > 248 && g > 248 && b > 248);
    if (isFrame) continue;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
}

const left = Math.max(0, minX - 1);
const top = Math.max(0, minY - 1);
const width = Math.min(info.width - left, maxX - left + 2);
const height = Math.min(info.height - top, maxY - top + 2);

const logo = await sharp(SRC)
  .extract({ left, top, width, height })
  .png({ compressionLevel: 9 })
  .toBuffer();

// ── 1b. Static WebP for the header <img> ─────────────────────────────────────
// The navigation logo is served from /logo/cmk-logo.webp with a plain <img>.
// Same pixels as the source artwork, only re-encoded to WebP (site-wide image
// policy). Deliberately NOT routed through astro:assets: mixing `densities`
// with explicit width/height makes Astro emit a malformed srcset (first
// candidate without a width descriptor) that browsers refuse to parse.
const logoMeta = await sharp(logo).metadata();
const logoWebp = await sharp(logo).webp({ quality: 92, effort: 6 }).toBuffer();
fs.mkdirSync(path.join(ROOT, 'public', 'logo'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'public', 'logo', 'cmk-logo.webp'), logoWebp);

// ── 2. Derive the square mark from the same artwork ─────────────────────────
// The mark is the artwork to the LEFT of the first fully transparent column
// (the gap between the saw-blade symbol and the wordmark). No redrawing.
const lmeta = await sharp(logo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const ldata = lmeta.data;
const linfo = lmeta.info;
let split = -1;
for (let x = 0; x < linfo.width; x++) {
  let empty = true;
  for (let y = 0; y < linfo.height; y++) {
    const i = (y * linfo.width + x) * linfo.channels;
    if (ldata[i + 3] > 8) {
      empty = false;
      break;
    }
  }
  if (empty) {
    split = x;
    break;
  }
}

let markBox;
if (split > 0) {
  const m = await sharp(logo)
    .extract({ left: 0, top: 0, width: split, height: linfo.height })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let mx0 = m.info.width;
  let my0 = m.info.height;
  let mx1 = -1;
  let my1 = -1;
  for (let y = 0; y < m.info.height; y++) {
    for (let x = 0; x < m.info.width; x++) {
      const i = (y * m.info.width + x) * m.info.channels;
      if (m.data[i + 3] < 8) continue;
      if (x < mx0) mx0 = x;
      if (x > mx1) mx1 = x;
      if (y < my0) my0 = y;
      if (y > my1) my1 = y;
    }
  }
  const mLeft = Math.max(0, mx0 - 2);
  const mTop = Math.max(0, my0 - 2);
  const mW = Math.min(m.info.width - mLeft, mx1 - mLeft + 3);
  const mH = Math.min(m.info.height - mTop, my1 - mTop + 3);
  markBox = { left: mLeft, top: mTop, width: mW, height: mH };
} else {
  const side = Math.min(linfo.width, linfo.height);
  markBox = { left: 0, top: 0, width: side, height: side };
}

const mark = await sharp(logo).extract(markBox).png({ compressionLevel: 9 }).toBuffer();
fs.writeFileSync(path.join(BRAND_DIR, 'mark.png'), mark);

// ── 3. Favicons derived from the mark ───────────────────────────────────────
const NAVY = { r: 3, g: 22, b: 40, alpha: 1 };

async function squarePng(size, navyTile) {
  const inner = Math.round(size * 0.86);
  const resized = await sharp(mark)
    .resize({ width: inner, height: inner, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const bg = navyTile ? NAVY : { r: 0, g: 0, b: 0, alpha: 0 };
  return sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    .composite([
      {
        input: resized,
        left: Math.round((size - inner) / 2),
        top: Math.round((size - inner) / 2),
      },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

for (const size of [16, 32, 192, 512]) {
  fs.writeFileSync(path.join(PUBLIC_FAV_DIR, `favicon-${size}x${size}.png`), await squarePng(size, false));
}

fs.writeFileSync(path.join(FAV_DIR, 'apple-touch-icon.png'), await squarePng(180, true));
fs.writeFileSync(path.join(PUBLIC_FAV_DIR, 'mstile-150x150.png'), await squarePng(150, true));

// ── 4. ICO container (16 / 32 / 48 px PNG payloads) ─────────────────────────
function buildIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);
  const dir = Buffer.alloc(16 * entries.length);
  let offset = 6 + dir.length;
  entries.forEach((entry, i) => {
    const o = i * 16;
    dir[o] = entry.size >= 256 ? 0 : entry.size;
    dir[o + 1] = entry.size >= 256 ? 0 : entry.size;
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(entry.data.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += entry.data.length;
  });
  return Buffer.concat([header, dir, ...entries.map((e) => e.data)]);
}

const icoEntries = [];
for (const size of [16, 32, 48]) {
  icoEntries.push({ size, data: await squarePng(size, false) });
}
fs.writeFileSync(path.join(FAV_DIR, 'favicon.ico'), buildIco(icoEntries));

// ── 5. Web manifest ─────────────────────────────────────────────────────────
const manifest = {
  name: 'Custom Machine Knives',
  short_name: 'CM Knives',
  description:
    'Manufacturer of industrial machine knives for printing, packaging, converting, food processing and recycling.',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#F5F4EF',
  theme_color: '#031628',
  icons: [
    { src: '/favicons/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
    { src: '/favicons/favicon-512x512.png', sizes: '512x512', type: 'image/png' },
  ],
};
fs.writeFileSync(path.join(ROOT, 'public', 'site.webmanifest'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

const lmeta2 = await sharp(logo).metadata();
const mmeta = await sharp(mark).metadata();
console.log(
  `[logo] public/logo/cmk-logo.webp ${logoMeta.width}x${logoMeta.height}` +
    ` | src/assets/brand/mark.png ${mmeta.width}x${mmeta.height}` +
    ` | favicons 16/32/48/192/512 + apple-touch + mstile + ico + manifest`
);
