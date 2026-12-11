// scripts/generate-axis-blueprints.mjs
// ─────────────────────────────────────────────────────────────────────────────
// Generates one technical CAD blueprint SVG per industry axis page
// (/products/<industry>/) into public/images/products/.
//
// Why a generator: the 14 industry sheets share one drawing language — grid,
// line weights, title block, "TO DRAWING" annotation rule — and differ only
// in blade geometry and labels. Hand-authoring them guarantees drift.
//
// Hard rules honoured by every sheet:
//   • Vector only — no raster asset, no script, no external reference.
//   • NO numeric dimension is printed. Every callout names the form or the
//     parameter that comes from the buyer's drawing ("OD TO DRAWING",
//     "TOOTH COUNT TO DRAWING"). A buyer can never read a stock size off it.
//   • Only the four material grades already published site-wide.
//   • UTF-8 without BOM.
//
// Usage: node scripts/generate-axis-blueprints.mjs
// ─────────────────────────────────────────────────────────────────────────────

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'public', 'images', 'products');

const F = (n) => n.toFixed(1);
const BLUE = '#0F4C81';

/**
 * Escape a string for use as XML text content or as an attribute value.
 * Without this, any "&" in a label ("PAPER & PULP", "TEXTILE & NON-WOVEN")
 * becomes an illegal XML entity reference and the whole sheet fails to parse
 * in the browser — the <img> then renders with naturalWidth === 0.
 */
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const DEFS = `  <defs>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="${BLUE}" stroke-opacity="0.045" stroke-width="1"/>
    </pattern>
    <pattern id="grid-lg" width="160" height="160" patternUnits="userSpaceOnUse">
      <rect width="160" height="160" fill="url(#grid)"/>
      <path d="M160 0H0V160" fill="none" stroke="${BLUE}" stroke-opacity="0.09" stroke-width="1"/>
    </pattern>
    <linearGradient id="steel" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0%" stop-color="#F1F5F9"/>
      <stop offset="38%" stop-color="#D7DFE9"/>
      <stop offset="62%" stop-color="#B7C3D1"/>
      <stop offset="100%" stop-color="#8FA0B4"/>
    </linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#94A3B8"/>
      <stop offset="45%" stop-color="#E2E8F0"/>
      <stop offset="100%" stop-color="#64748B"/>
    </linearGradient>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 1L10 5L0 9Z" fill="${BLUE}" fill-opacity="0.8"/>
    </marker>
  </defs>`;

const CHROME = `  <rect width="1024" height="576" fill="#F8FAFC"/>
  <rect width="1024" height="576" fill="url(#grid-lg)"/>
  <rect x="16" y="16" width="992" height="544" fill="none" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="1.5"/>
  <rect x="28" y="28" width="968" height="520" fill="none" stroke="${BLUE}" stroke-opacity="0.18" stroke-width="1"/>

  <g stroke="${BLUE}" stroke-opacity="0.5" stroke-width="1.2">
    <path d="M28 52h22M39 41v22"/>
    <path d="M996 52h-22M985 41v22"/>
    <path d="M28 524h22M39 513v22"/>
    <path d="M996 524h-22M985 513v22"/>
  </g>`;

function polar(cx, cy, r, deg) {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
}

function toothedRim(cx, cy, rTip, rRoot, teeth) {
  const step = 360 / teeth;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const [rx, ry] = polar(cx, cy, rRoot, a);
    const [tx, ty] = polar(cx, cy, rTip, a + step / 2);
    const [nx, ny] = polar(cx, cy, rRoot, a + step);
    d += `${i === 0 ? 'M' : 'L'}${F(rx)} ${F(ry)}L${F(tx)} ${F(ty)}L${F(nx)} ${F(ny)}`;
  }
  return `${d}Z`;
}

function sawRim(cx, cy, rTip, rRoot, teeth) {
  const step = 360 / teeth;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const [rx, ry] = polar(cx, cy, rRoot, a);
    const [fx, fy] = polar(cx, cy, rTip, a + step * 0.45);
    const [nx, ny] = polar(cx, cy, rRoot, a + step);
    d += `${i === 0 ? 'M' : 'L'}${F(rx)} ${F(ry)}L${F(fx)} ${F(fy)}L${F(nx)} ${F(ny)}`;
  }
  return `${d}Z`;
}

function serratedBar(x0, x1, yTop, yBase, teeth) {
  const step = (x1 - x0) / teeth;
  let d = `M${F(x0)} ${F(yTop)}`;
  for (let i = 0; i < teeth; i++) {
    const a = x0 + step * i;
    d += `L${F(a + step / 2)} ${F(yTop - 9)}L${F(a + step)} ${F(yTop)}`;
  }
  return `${d}L${F(x1)} ${F(yBase)}L${F(x0)} ${F(yBase)}Z`;
}

function hookBar(x0, x1, yTop, yBase, hooks) {
  const step = (x1 - x0) / hooks;
  let d = `M${F(x0)} ${F(yTop)}`;
  for (let i = 0; i < hooks; i++) {
    const a = x0 + step * i;
    d += `L${F(Math.min(a + step * 2, x1))} ${F(yTop + 16)}L${F(Math.min(a + step * 3, x1))} ${F(yTop)}`;
  }
  return `${d}L${F(x1)} ${F(yBase)}L${F(x0)} ${F(yBase)}Z`;
}

/* ── legibility pass ──────────────────────────────────────────────────────── */

/**
 * The sheet is rendered into a ~490 px wide hero slot, so every stroke, fill
 * and glyph has to survive a ~50 % downscale. The templates below are drawn at
 * "thin technical drawing" weight; this single pass lifts opacity, stroke
 * width and type size once, in one place, so all 18 sheets stay consistent.
 *
 * Idempotent by construction: it always runs on freshly built template output,
 * never on a previously transformed file.
 */
const LEGIBILITY = {
  opacity: 2.4,
  stroke: 1.45,
  maxOpacity: 1,
};

const boostOpacity = (v) => Math.min(LEGIBILITY.maxOpacity, Number(v) * LEGIBILITY.opacity).toFixed(2);

/**
 * Only line weight and opacity are lifted here. Type size is NOT scaled
 * globally: the sheet has fixed cells (title block, notes block, panel
 * frames) whose text would overflow if every <text> grew. Type sizes are
 * therefore set explicitly, per hierarchy level, in the templates below.
 */
function boost(svg) {
  return svg
    .replace(/stroke-opacity="([\d.]+)"/g, (_m, v) => `stroke-opacity="${boostOpacity(v)}"`)
    .replace(/fill-opacity="([\d.]+)"/g, (_m, v) => `fill-opacity="${boostOpacity(v)}"`)
    .replace(/stroke-width="([\d.]+)"/g, (_m, v) =>
      `stroke-width="${Math.min(6, Math.max(1.2, Number(v) * LEGIBILITY.stroke)).toFixed(2)}"`);
}

/* ── shared drawing pieces ────────────────────────────────────────────────── */

const centreLines = (cx, cy, r) => `    <g stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9" stroke-dasharray="14 5 4 5">
      <path d="M${F(cx)} ${F(cy - r - 14)}V${F(cy + r + 14)}"/>
      <path d="M${F(cx - r - 14)} ${F(cy)}H${F(cx + r + 14)}"/>
    </g>`;

const odDimension = (cx, cy, r) => `    <g stroke="${BLUE}" stroke-opacity="0.65" stroke-width="0.9">
      <path d="M${F(cx)} ${F(cy - r)}V${F(cy - r - 16)}"/>
      <path d="M${F(cx)} ${F(cy + r)}V${F(cy + r + 16)}"/>
      <path d="M${F(cx)} ${F(cy - r - 16)}V${F(cy + r + 16)}" marker-start="url(#arrow)" marker-end="url(#arrow)"/>
    </g>
    <text x="${F(cx - 6)}" y="${F(cy + r + 38)}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" fill="${BLUE}" fill-opacity="1" font-weight="600">OD TO DRAWING</text>`;

const caption = (label, note, x, y) => `    <g font-family="ui-monospace, monospace" fill="${BLUE}">
      <text x="${F(x)}" y="${F(y)}" text-anchor="middle" font-size="15" letter-spacing="0.9" fill-opacity="1" font-weight="700">${esc(label)}</text>
      <text x="${F(x)}" y="${F(y + 19)}" text-anchor="middle" font-size="12" letter-spacing="0.4" fill-opacity="1">${esc(note)}</text>
    </g>`;

const lead = (x1, y1, x2, y2, text, tx, ty, anchor = 'start') => `    <g stroke="${BLUE}" stroke-opacity="1" stroke-width="1.6">
      <path d="M${F(x1)} ${F(y1)}L${F(x2)} ${F(y2)}"/>
    </g>
    <text x="${F(tx)}" y="${F(ty)}" text-anchor="${anchor}" font-family="ui-monospace, monospace" font-size="13" fill="${BLUE}" fill-opacity="1" font-weight="700">${esc(text)}</text>`;

/** Hub + bore + bolt circle shared by every disc-type view. */
function hub(cx, cy, r) {
  return `    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.3)}" fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.6" stroke-width="1.1"/>
    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.19)}" fill="none" stroke="${BLUE}" stroke-opacity="0.3" stroke-width="0.7"/>
    <g fill="#F1F5F9" stroke="${BLUE}" stroke-opacity="0.5" stroke-width="0.9">
      ${[0, 90, 180, 270]
        .map((a) => {
          const [x, y] = polar(cx, cy, r * 0.46, a);
          return `<circle cx="${F(x)}" cy="${F(y)}" r="6"/>`;
        })
        .join('\n      ')}
    </g>`;
}

/** Mounting slots used on every strip-type view. */
function slots(x0, x1, y) {
  const n = 3;
  const span = (x1 - x0) / n;
  return `    <g fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9">
      ${Array.from({ length: n }, (_, i) => {
        const cx = x0 + span * (i + 0.5);
        return `<rect x="${F(cx - 26)}" y="${F(y - 6)}" width="52" height="12" rx="6"/>`;
      }).join('\n      ')}
    </g>`;
}

/** Length dimension under a strip-type view. */
function lengthDim(x0, x1, y) {
  return `    <g stroke="${BLUE}" stroke-opacity="0.65" stroke-width="0.9">
      <path d="M${F(x0)} ${F(y - 10)}V${F(y + 6)}"/>
      <path d="M${F(x1)} ${F(y - 10)}V${F(y + 6)}"/>
      <path d="M${F(x0)} ${F(y)}H${F(x1)}" marker-start="url(#arrow)" marker-end="url(#arrow)"/>
    </g>
    <text x="${F((x0 + x1) / 2)}" y="${F(y + 22)}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" fill="${BLUE}" fill-opacity="1" font-weight="600">LENGTH TO DRAWING</text>`;
}

/** Bevel-angle callout under a strip-type view. */
const bevelCallout = (x, y) => `    <g stroke="${BLUE}" stroke-opacity="0.65" stroke-width="0.9">
      <path d="M${F(x)} ${F(y)}V${F(y + 18)}"/>
      <path d="M${F(x)} ${F(y + 18)}A 16 16 0 0 0 ${F(x + 12)} ${F(y + 11)}"/>
    </g>
    <text x="${F(x + 18)}" y="${F(y + 20)}" font-family="ui-monospace, monospace" font-size="11" fill="${BLUE}" fill-opacity="1" font-weight="600">BEVEL ANGLE</text>`;
/* ── round (disc-type) views ──────────────────────────────────────────────── */

function roundView(kind, cx, cy, r, label, note) {
  const p = [];
  p.push(centreLines(cx, cy, r));
  p.push(odDimension(cx, cy, r));

  if (kind === 'disc') {
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.2"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r - 9)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="1.3"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.62)}" fill="none" stroke="${BLUE}" stroke-opacity="0.35" stroke-width="0.8" stroke-dasharray="4 3"/>`);
    p.push(hub(cx, cy, r));
    p.push(lead(cx + r * 0.72, cy - r * 0.72, cx + r * 0.5, cy - r * 0.5, 'R', cx + r * 0.76, cy - r * 0.72));
  }

  if (kind === 'toothed') {
    p.push(`    <path d="${toothedRim(cx, cy, r, r - 12, 32)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.1"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r - 9)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="1.3"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.6)}" fill="none" stroke="${BLUE}" stroke-opacity="0.35" stroke-width="0.8" stroke-dasharray="4 3"/>`);
    p.push(hub(cx, cy, r));
    p.push(lead(cx + r * 0.66, cy - r * 0.66, cx + r * 0.46, cy - r * 0.46, 'R', cx + r * 0.7, cy - r * 0.66));
  }

  if (kind === 'saw') {
    p.push(`    <path d="${sawRim(cx, cy, r, r - 14, 28)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.1"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r - 16)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="1.3"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.56)}" fill="#E7ECF3" stroke="${BLUE}" stroke-opacity="0.4" stroke-width="0.9"/>`);
    p.push(hub(cx, cy, r));
  }

  if (kind === 'annular') {
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.2"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r - 8)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="1.2"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.56)}" fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.6" stroke-width="1.1"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.46)}" fill="none" stroke="${BLUE}" stroke-opacity="0.3" stroke-width="0.7" stroke-dasharray="3 3"/>`);
    p.push(lead(cx, cy - r, cx, cy - r - 22, 'OUTER Ø TO DRAWING', cx + 8, cy - r - 16));
  }


  if (kind === 'segmented') {
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.2"/>`);
    p.push(`    <g stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9">
      ${Array.from({ length: 24 }, (_, i) => {
        const a = i * 15;
        const [x1, y1] = polar(cx, cy, r * 0.58, a);
        const [x2, y2] = polar(cx, cy, r - 4, a);
        return `<path d="M${F(x1)} ${F(y1)}L${F(x2)} ${F(y2)}"/>`;
      }).join('\n      ')}
    </g>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.56)}" fill="#E2E8F0" stroke="${BLUE}" stroke-opacity="0.6" stroke-width="1.1"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.3)}" fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.6" stroke-width="1.1"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.18)}" fill="none" stroke="${BLUE}" stroke-opacity="0.3" stroke-width="0.7"/>`);
    p.push(`    <g fill="#F1F5F9" stroke="${BLUE}" stroke-opacity="0.5" stroke-width="0.8">
      ${Array.from({ length: 12 }, (_, i) => {
        const [x, y] = polar(cx, cy, r * 0.8, i * 30 + 15);
        return `<circle cx="${F(x)}" cy="${F(y)}" r="4.5"/>`;
      }).join('\n      ')}
    </g>`);
  }

  if (kind === 'rotary') {
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r + 8)}" fill="#E7ECF3" stroke="${BLUE}" stroke-opacity="0.35" stroke-width="0.9"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.2"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r - 8)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.4"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.58)}" fill="none" stroke="${BLUE}" stroke-opacity="0.38" stroke-width="0.8" stroke-dasharray="4 3"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.3)}" fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.6" stroke-width="1.1"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.2)}" fill="none" stroke="${BLUE}" stroke-opacity="0.3" stroke-width="0.7"/>`);
    p.push(`    <g fill="#F1F5F9" stroke="${BLUE}" stroke-opacity="0.5" stroke-width="0.9">
      <rect x="${F(cx - 6)}" y="${F(cy - r * 0.82)}" width="12" height="26" rx="3"/>
      <rect x="${F(cx - 6)}" y="${F(cy + r * 0.82 - 26)}" width="12" height="26" rx="3"/>
      <rect x="${F(cx - r * 0.82)}" y="${F(cy - 6)}" width="26" height="12" rx="3"/>
      <rect x="${F(cx + r * 0.82 - 26)}" y="${F(cy - 6)}" width="26" height="12" rx="3"/>
    </g>`);
    p.push(lead(cx + r * 0.5, cy - r * 0.72, cx + r * 0.34, cy - r * 0.5, 'EDGE BEVEL', cx + r * 0.54, cy - r * 0.76));
  }

  if (kind === 'rotor') {
    p.push(`    <g fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1">
      <path d="M${F(cx)} ${F(cy - 56)}L${F(cx + 34)} ${F(cy - 26)}L${F(cx + 16)} ${F(cy + 36)}L${F(cx - 16)} ${F(cy + 36)}L${F(cx - 34)} ${F(cy - 26)}Z"/>
      <path d="M${F(cx + 36)} ${F(cy - 4)}L${F(cx + 84)} ${F(cy + 10)}L${F(cx + 68)} ${F(cy + 54)}L${F(cx + 24)} ${F(cy + 44)}Z"/>
      <path d="M${F(cx - 36)} ${F(cy - 4)}L${F(cx - 84)} ${F(cy + 10)}L${F(cx - 68)} ${F(cy + 54)}L${F(cx - 24)} ${F(cy + 44)}Z"/>
    </g>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy + 4)}" r="30" fill="#E2E8F0" stroke="${BLUE}" stroke-opacity="0.6" stroke-width="1.1"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy + 4)}" r="16" fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.6" stroke-width="1.1"/>`);
    p.push(`    <g stroke="${BLUE}" stroke-opacity="0.55" stroke-width="0.9" fill="none">
      <path d="M${F(cx - 40)} ${F(cy - 42)}A 58 58 0 0 1 ${F(cx + 8)} ${F(cy - 52)}"/>
      <path d="M${F(cx + 8)} ${F(cy - 52)}l-1 7l7 -2Z" fill="${BLUE}" fill-opacity="0.55" stroke="none"/>
    </g>`);
  }

  if (kind === 'plate') {
    p.push(`    <path d="M${F(cx)} ${F(cy - r)}L${F(cx + r * 0.86)} ${F(cy - r * 0.5)}L${F(cx + r * 0.86)} ${F(cy + r * 0.5)}L${F(cx)} ${F(cy + r)}L${F(cx - r * 0.86)} ${F(cy + r * 0.5)}L${F(cx - r * 0.86)} ${F(cy - r * 0.5)}Z" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.1"/>`);
    p.push(`    <path d="M${F(cx)} ${F(cy - r)}L${F(cx + r * 0.86)} ${F(cy - r * 0.5)}L${F(cx)} ${F(cy)}L${F(cx - r * 0.86)} ${F(cy - r * 0.5)}Z" fill="#DCE3EB" stroke="${BLUE}" stroke-opacity="0.35" stroke-width="0.8"/>`);
    p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.3)}" fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.6" stroke-width="1.1"/>`);
    p.push(`    <rect x="${F(cx - 8)}" y="${F(cy - 12)}" width="16" height="20" rx="3" fill="#F1F5F9" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="0.9"/>`);
    p.push(`    <g fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9">
      <circle cx="${F(cx - r * 0.45)}" cy="${F(cy - r * 0.42)}" r="5"/>
      <circle cx="${F(cx + r * 0.45)}" cy="${F(cy - r * 0.42)}" r="5"/>
    </g>`);
  }

  if (kind === 'coil') {
    p.push(`    <circle cx="${F(cx - 8)}" cy="${F(cy)}" r="${F(r - 6)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.1"/>`);
    p.push(`    <circle cx="${F(cx - 8)}" cy="${F(cy)}" r="${F(r * 0.78)}" fill="#F8FAFC" stroke="${BLUE}" stroke-opacity="0.5" stroke-width="1"/>`);
    p.push(`    <circle cx="${F(cx - 8)}" cy="${F(cy)}" r="${F(r * 0.62)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.4" stroke-width="0.9"/>`);
    p.push(`    <circle cx="${F(cx - 8)}" cy="${F(cy)}" r="${F(r * 0.46)}" fill="#F8FAFC" stroke="${BLUE}" stroke-opacity="0.35" stroke-width="0.8"/>`);
    p.push(`    <circle cx="${F(cx - 8)}" cy="${F(cy)}" r="${F(r * 0.3)}" fill="url(#edge)" stroke="${BLUE}" stroke-opacity="0.35" stroke-width="0.8"/>`);
    p.push(`    <path d="M${F(cx + r - 6)} ${F(cy - 24)}L${F(cx + r + 40)} ${F(cy - 48)}L${F(cx + r + 40)} ${F(cy - 32)}L${F(cx + r)} ${F(cy - 10)}Z" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1"/>`);
    p.push(`    <path d="M${F(cx + r)} ${F(cy - 10)}L${F(cx + r + 40)} ${F(cy - 32)}L${F(cx + r + 40)} ${F(cy - 26)}L${F(cx + r + 1)} ${F(cy - 4)}Z" fill="url(#edge)" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.8"/>`);
  }

  p.push(caption(label, note, cx, cy + r + 60));
  return `  <g>\n${p.join('\n')}\n  </g>`;
}

/* ── strip-type views (drawn in the right-hand column) ────────────────────── */

function stripView(kind, x0, x1, label, note) {
  const p = [];
  const yTop = 190;
  const yBase = 258;
  const cy = (yTop + yBase) / 2;

  p.push(`    <g stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9" stroke-dasharray="14 5 4 5">
      <path d="M${F(x0 - 18)} ${F(cy)}H${F(x1 + 18)}"/>
    </g>`);

  if (kind === 'straight') {
    p.push(`    <path d="M${F(x0)} ${F(yTop)}H${F(x1)}L${F(x1 + 12)} ${F(yTop - 10)}H${F(x0 + 12)}Z" fill="#CBD5E1" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9"/>`);
    p.push(`    <path d="M${F(x0)} ${F(yTop)}H${F(x1)}V${F(yBase)}H${F(x0)}Z" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.2"/>`);
    p.push(`    <path d="M${F(x0)} ${F(yBase)}H${F(x1)}L${F(x1 - 12)} ${F(yBase + 10)}H${F(x0 + 12)}Z" fill="url(#edge)" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9"/>`);
    p.push(slots(x0 + 20, x1 - 20, cy));
    p.push(bevelCallout(x0 + 46, yBase + 10));
  }

  if (kind === 'serrated') {
    p.push(`    <path d="${serratedBar(x0, x1, yTop, yBase, 15)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.1"/>`);
    p.push(`    <path d="M${F(x0)} ${F(yTop)}H${F(x1)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.2"/>`);
    p.push(`    <path d="M${F(x0)} ${F(yBase)}H${F(x1)}L${F(x1 - 12)} ${F(yBase + 10)}H${F(x0 + 12)}Z" fill="url(#edge)" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9"/>`);
    p.push(slots(x0 + 20, x1 - 20, cy));
    p.push(lead(x0 + 40, yTop - 9, x0 + 8, yTop - 34, 'TOOTH PITCH TO DRAWING', x0 + 12, yTop - 40));
  }

  if (kind === 'hook') {
    p.push(`    <path d="${hookBar(x0, x1, yTop, yBase, 7)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.1"/>`);
    p.push(`    <path d="M${F(x0)} ${F(yBase)}H${F(x1)}L${F(x1 - 12)} ${F(yBase + 10)}H${F(x0 + 12)}Z" fill="url(#edge)" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9"/>`);
    p.push(slots(x0 + 20, x1 - 20, cy - 8));
    p.push(lead(x0 + 52, yBase + 14, x0 + 22, yBase + 34, 'HOOK DEPTH', x0 + 26, yBase + 40));
  }

  if (kind === 'perforated') {
    p.push(`    <path d="M${F(x0)} ${F(yTop)}H${F(x1)}L${F(x1 + 12)} ${F(yTop - 10)}H${F(x0 + 12)}Z" fill="#CBD5E1" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9"/>`);
    p.push(`    <path d="M${F(x0)} ${F(yTop)}H${F(x1)}V${F(yBase)}H${F(x0)}Z" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.2"/>`);
    p.push(`    <path d="M${F(x0)} ${F(yBase)}H${F(x1)}L${F(x1 - 12)} ${F(yBase + 10)}H${F(x0 + 12)}Z" fill="url(#edge)" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9"/>`);
    p.push(`    <g fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.5" stroke-width="0.9">
      ${Array.from({ length: 8 }, (_, i) => `<circle cx="${F(x0 + 18 + i * 26)}" cy="${F(cy)}" r="4.5"/>`).join('\n      ')}
    </g>`);
    p.push(lead(x0 + 44, cy, x0 + 14, cy + 42, 'PERFORATION TO DRAWING', x0 + 18, yBase + 48));
  }

  if (kind === 'tapered') {
    p.push(`    <path d="M${F(x0)} ${F(yTop + 6)}L${F(x1)} ${F(yTop)}L${F(x1)} ${F(yBase)}L${F(x0)} ${F(yBase - 6)}Z" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.2"/>`);
    p.push(`    <path d="M${F(x0)} ${F(yTop + 6)}L${F(x1)} ${F(yTop)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="1.3"/>`);
    p.push(`    <path d="M${F(x0)} ${F(yBase - 6)}L${F(x1)} ${F(yBase)}" fill="none" stroke="${BLUE}" stroke-opacity="0.4" stroke-width="1"/>`);
    p.push(`    <g fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9">
      <rect x="${F(x0 + 26)}" y="${F(cy - 7)}" width="46" height="13" rx="6"/>
      <rect x="${F(x0 + 96)}" y="${F(cy - 7)}" width="46" height="13" rx="6"/>
      <rect x="${F(x0 + 166)}" y="${F(cy - 7)}" width="46" height="13" rx="6"/>
    </g>`);
    p.push(lead(x1 - 6, yTop + 2, x1 + 20, yTop - 26, 'TAPER TO DRAWING', 996, yTop - 30, 'end'));
  }

  if (kind === 'wedge') {
    p.push(`    <path d="M${F(x0)} ${F(yTop + 10)}L${F(x1)} ${F(yTop)}L${F(x1)} ${F(yBase)}L${F(x0)} ${F(yBase - 10)}Z" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="1.2"/>`);
    p.push(`    <path d="M${F(x0)} ${F(yTop + 10)}L${F(x1)} ${F(yTop)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="1.3"/>`);
    p.push(`    <path d="M${F(x0)} ${F(yTop + 10)}L${F(x0)} ${F(yBase - 10)}" fill="none" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="1.2"/>`);
    p.push(bevelCallout(x0 + 44, yBase - 10));
  }

  p.push(lengthDim(x0, x1, yBase + 26));
  p.push(caption(label, note, (x0 + x1) / 2, 392));
  return `  <g>\n${p.join('\n')}\n  </g>`;
}
/* ── shape-axis panels ───────────────────────────────────────────────────── */
/*
 * The four shape axes (pointed tip, razor, saw, carbide) describe blade
 * PROFILES, not disc families. They therefore get their own three-panel
 * layout instead of the two-round-views-plus-one-strip layout of the industry
 * sheets: each panel shows the profile the axis is named after.
 */

const PANELS = [
  { x: 44, w: 292 },
  { x: 366, w: 292 },
  { x: 688, w: 292 },
];
const PANEL_TOP = 104;
const PANEL_H = 248;

function panelFrame(px, pw, tag) {
  return `    <g>
      <rect x="${F(px)}" y="${F(PANEL_TOP)}" width="${F(pw)}" height="${F(PANEL_H)}" fill="none" stroke="${BLUE}" stroke-opacity="0.5" stroke-width="1"/>
      <text x="${F(px)}" y="${F(PANEL_TOP - 10)}" font-family="ui-monospace, monospace" font-size="14" letter-spacing="1.2" fill="${BLUE}" fill-opacity="1" font-weight="700">${esc(tag)}</text>
    </g>`;
}

const centreLineV = (cx, y0, y1) =>
  `    <g stroke="${BLUE}" stroke-opacity="0.5" stroke-width="0.9" stroke-dasharray="14 5 4 5">
      <path d="M${F(cx)} ${F(y0)}V${F(y1)}"/>
    </g>`;

const centreLineH = (cy, x0, x1) =>
  `    <g stroke="${BLUE}" stroke-opacity="0.5" stroke-width="0.9" stroke-dasharray="14 5 4 5">
      <path d="M${F(x0)} ${F(cy)}H${F(x1)}"/>
    </g>`;

/** VIEW A — pointed tip / piercing tip blade, plan view. */
function pointedTipBlade(cx, cy) {
  const p = [];
  const halfW = 40;
  const tip = cy - 84;
  const shoulder = cy + 16;
  const base = cy + 88;
  p.push(centreLineV(cx, tip - 26, base + 16));
  p.push(`    <path d="M${F(cx - halfW)} ${F(base)}L${F(cx + halfW)} ${F(base)}L${F(cx + halfW)} ${F(shoulder)}L${F(cx)} ${F(tip)}L${F(cx - halfW)} ${F(shoulder)}Z" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.75" stroke-width="1.4"/>`);
  p.push(`    <path d="M${F(cx - halfW)} ${F(shoulder)}L${F(cx)} ${F(tip)}L${F(cx + halfW)} ${F(shoulder)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.75" stroke-width="1.6"/>`);
  p.push(`    <path d="M${F(cx - halfW)} ${F(base)}L${F(cx + halfW)} ${F(base)}" fill="none" stroke="url(#edge)" stroke-width="4"/>`);
  p.push(`    <g stroke="${BLUE}" stroke-opacity="0.8" stroke-width="1">
      <path d="M${F(cx - 52)} ${F(cy + 34)}L${F(cx - 30)} ${F(cy + 6)}"/>
      <path d="M${F(cx + 52)} ${F(cy + 34)}L${F(cx + 30)} ${F(cy + 6)}"/>
      <path d="M${F(cx - 50)} ${F(cy + 30)}A 62 62 0 0 1 ${F(cx + 50)} ${F(cy + 30)}" fill="none" stroke-dasharray="4 3"/>
    </g>`);
  p.push(lead(cx + 34, cy + 8, cx + 78, cy + 44, 'TIP ANGLE TO DRAWING', cx + 138, cy + 48, 'end'));
  p.push(lead(cx - 34, cy + 10, cx - 84, cy + 52, 'RELIEF ANGLE', cx - 138, cy + 56, 'start'));
  return p.join('\n');
}

/** VIEW B — rotary piercing punch disc with three points. */
function piercePunchDisc(cx, cy, r) {
  const p = [];
  p.push(centreLines(cx, cy, r));
  p.push(odDimension(cx, cy, r));
  p.push(`    <path d="${toothedRim(cx, cy, r, r - 20, 3)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.75" stroke-width="1.4"/>`);
  p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r - 20)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.4"/>`);
  p.push(hub(cx, cy, r));
  p.push(lead(cx + r * 0.55, cy - r * 0.55, cx + 112, cy - r * 0.62, 'POINT PROFILE', cx + 140, cy - r * 0.6, 'end'));
  return p.join('\n');
}

/** VIEW C — pointed slitter knife with a ground point at the leading end. */
function pointedSlitterStrip(cx, cy, halfW) {
  const p = [];
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const yTop = cy - 34;
  const yBase = cy + 34;
  p.push(centreLineH(cy, x0 - 24, x1 + 24));
  p.push(`    <path d="M${F(x0 + 46)} ${F(yTop)}L${F(x1)} ${F(yTop)}L${F(x1)} ${F(yBase)}L${F(x0 + 46)} ${F(yBase)}L${F(x0)} ${F(cy)}Z" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.75" stroke-width="1.3"/>`);
  p.push(`    <path d="M${F(x0 + 46)} ${F(yTop)}L${F(x0)} ${F(cy)}L${F(x0 + 46)} ${F(yBase)}" fill="none" stroke="url(#edge)" stroke-width="3.2"/>`);
  p.push(`    <path d="M${F(x0 + 46)} ${F(yTop)}L${F(x1)} ${F(yTop)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.4"/>`);
  p.push(slots(x0 + 66, x1 - 30, cy));
  p.push(lead(x0 + 22, cy, x0 + 4, cy + 54, 'POINT RADIUS TO DRAWING', cx - 140, cy + 58, 'start'));
  p.push(lead(x1 - 10, yTop + 2, x1 - 24, yTop - 34, 'BEVEL ANGLE', cx + 140, yTop - 38, 'end'));
  return p.join('\n');
}

/** Razor blade, plan view. `edges` = 1 (single edge) or 2 (double edge). */
function razorBlade(cx, cy, edges) {
  const p = [];
  const halfW = 92;
  const halfH = 36;
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const yTop = cy - halfH;
  const yBase = cy + halfH;
  p.push(centreLineH(cy, x0 - 26, x1 + 26));
  p.push(`    <rect x="${F(x0)}" y="${F(yTop)}" width="${F(halfW * 2)}" height="${F(halfH * 2)}" rx="7" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.75" stroke-width="1.3"/>`);
  p.push(`    <path d="M${F(x0 + 7)} ${F(yTop)}L${F(x1 - 7)} ${F(yTop)}L${F(x1 - 13)} ${F(yTop + 13)}L${F(x0 + 13)} ${F(yTop + 13)}Z" fill="url(#edge)" stroke="${BLUE}" stroke-opacity="0.6" stroke-width="0.9"/>`);
  if (edges === 2) {
    p.push(`    <path d="M${F(x0 + 7)} ${F(yBase)}L${F(x1 - 7)} ${F(yBase)}L${F(x1 - 13)} ${F(yBase - 13)}L${F(x0 + 13)} ${F(yBase - 13)}Z" fill="url(#edge)" stroke="${BLUE}" stroke-opacity="0.6" stroke-width="0.9"/>`);
  }
  p.push(`    <g fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.7" stroke-width="1">
      <rect x="${F(cx - 14)}" y="${F(cy - 7)}" width="28" height="14" rx="6"/>
    </g>`);
  p.push(lead(x0 + 6, yTop + 4, x0 - 14, yTop - 34, 'CORNER RADIUS', cx - 140, yTop - 38, 'start'));
  p.push(lead(x1 - 6, cy, x1 - 24, cy + 42, 'EDGE THICKNESS TO DRAWING', cx + 140, cy + 46, 'end'));
  return p.join('\n');
}

/** Razor slitter disc with radial insert pockets. */
function razorSlitterDisc(cx, cy, r) {
  const p = [];
  p.push(centreLines(cx, cy, r));
  p.push(odDimension(cx, cy, r));
  p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.75" stroke-width="1.4"/>`);
  p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.78)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.3"/>`);
  p.push(`    <g stroke="${BLUE}" stroke-opacity="0.85" stroke-width="5" stroke-linecap="butt">
      ${Array.from({ length: 12 }, (_, i) => {
        const a = i * 30 + 15;
        const [x1, y1] = polar(cx, cy, r * 0.78, a);
        const [x2, y2] = polar(cx, cy, r - 5, a);
        return `<path d="M${F(x1)} ${F(y1)}L${F(x2)} ${F(y2)}"/>`;
      }).join('\n      ')}
    </g>`);
  p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.3)}" fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.8" stroke-width="1.2"/>`);
  p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.19)}" fill="none" stroke="${BLUE}" stroke-opacity="0.55" stroke-width="0.8"/>`);
  p.push(lead(cx + r * 0.7, cy - r * 0.5, cx + 112, cy - r * 0.56, 'INSERT SLOT TO DRAWING', cx + 140, cy - r * 0.56, 'end'));
  return p.join('\n');
}

/** Circular saw blade with gullet teeth and an arbor. */
function sawBladeDisc(cx, cy, r) {
  const p = [];
  p.push(centreLines(cx, cy, r));
  p.push(odDimension(cx, cy, r));
  p.push(`    <path d="${sawRim(cx, cy, r, r - 15, 40)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.75" stroke-width="1.3"/>`);
  p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r - 17)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.4"/>`);
  p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.56)}" fill="#E7ECF3" stroke="${BLUE}" stroke-opacity="0.65" stroke-width="1"/>`);
  p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.28)}" fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.8" stroke-width="1.2"/>`);
  p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r * 0.18)}" fill="none" stroke="${BLUE}" stroke-opacity="0.5" stroke-width="0.8"/>`);
  p.push(`    <g fill="#F1F5F9" stroke="${BLUE}" stroke-opacity="0.7" stroke-width="0.9">
      ${[0, 120, 240]
        .map((a) => {
          const [x, y] = polar(cx, cy, r * 0.42, a);
          return `<circle cx="${F(x)}" cy="${F(y)}" r="5.5"/>`;
        })
        .join('\n      ')}
    </g>`);
  p.push(lead(cx + r * 0.6, cy - r * 0.62, cx + 112, cy - r * 0.68, 'TOOTH PROFILE', cx + 140, cy - r * 0.66, 'end'));
  return p.join('\n');
}

/** Band saw blade with gulleted teeth. */
function bandSawStrip(cx, cy, halfW) {
  const p = [];
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  const yTop = cy - 26;
  const yBase = cy + 30;
  p.push(centreLineH(cy, x0 - 24, x1 + 24));
  p.push(`    <path d="${serratedBar(x0, x1, yTop, yBase, 22)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.75" stroke-width="1.2"/>`);
  p.push(`    <path d="M${F(x0)} ${F(yTop)}H${F(x1)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.3"/>`);
  p.push(`    <path d="M${F(x0)} ${F(yBase)}H${F(x1)}" fill="none" stroke="url(#edge)" stroke-width="3"/>`);
  p.push(lead(x0 + 44, yTop - 8, x0 + 16, yTop - 40, 'GULLET PROFILE TO DRAWING', x0 + 20, yTop - 44));
  p.push(lead(x1 - 16, yBase, x1 - 24, yBase + 36, 'THICKNESS TO DRAWING', cx + 140, yBase + 40, 'end'));
  return p.join('\n');
}

/** Segmented carbide-tipped saw blade. */
function segmentedSawStrip(cx, cy, halfW) {
  const p = [];
  const x0 = cx - halfW;
  const segW = (halfW * 2 - 30) / 3;
  const yTop = cy - 24;
  const yBase = cy + 30;
  p.push(centreLineH(cy, x0 - 20, x0 + halfW * 2 + 20));
  for (let i = 0; i < 3; i++) {
    const sx = x0 + i * (segW + 15);
    p.push(`    <g>
      <path d="${serratedBar(sx, sx + segW, yTop, yBase, 9)}" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.75" stroke-width="1.1"/>
      <g fill="#94A3B8" stroke="${BLUE}" stroke-opacity="0.8" stroke-width="0.9">
        ${Array.from({ length: 9 }, (_, k) => {
          const step = segW / 9;
          const tx = sx + step * k + step * 0.5;
          return `<rect x="${F(tx - 4)}" y="${F(yTop - 12)}" width="8" height="9" rx="1.5"/>`;
        }).join('\n        ')}
      </g>
    </g>`);
  }
  p.push(lead(x0 + 30, yTop - 12, x0 + 4, yTop - 42, 'CARBIDE TIP TO DRAWING', x0 + 8, yTop - 46));
  p.push(lead(x0 + halfW * 1.1, yBase, x0 + halfW * 1.1 - 20, yBase + 36, 'SEGMENT WIDTH', cx + 140, yBase + 40, 'end'));
  return p.join('\n');
}

/** Solid carbide knife, plan view with a ground cutting corner. */
function carbideSolidKnife(cx, cy) {
  const p = [];
  const x0 = cx - 96;
  const x1 = cx + 96;
  const yTop = cy - 34;
  const yBase = cy + 34;
  p.push(centreLineH(cy, x0 - 24, x1 + 24));
  p.push(`    <path d="M${F(x0)} ${F(yTop)}L${F(x1 - 44)} ${F(yTop)}L${F(x1)} ${F(cy)}L${F(x1 - 44)} ${F(yBase)}L${F(x0)} ${F(yBase)}Z" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.75" stroke-width="1.4"/>`);
  p.push(`    <path d="M${F(x1 - 44)} ${F(yTop)}L${F(x1)} ${F(cy)}L${F(x1 - 44)} ${F(yBase)}" fill="none" stroke="url(#edge)" stroke-width="4"/>`);
  p.push(`    <circle cx="${F(cx - 46)}" cy="${F(cy)}" r="14" fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.75" stroke-width="1.1"/>`);
  p.push(lead(x1 - 10, cy - 20, x1 - 24, cy - 46, 'EDGE RADIUS TO DRAWING', cx + 140, cy - 50, 'end'));
  p.push(lead(cx - 46, cy + 14, cx - 46, cy + 44, 'BORE TO DRAWING', cx - 30, cy + 48));
  return p.join('\n');
}

/** Carbide-tipped holder with brazed tips. */
function carbideTipHolder(cx, cy) {
  const p = [];
  const x0 = cx - 96;
  const x1 = cx + 96;
  const yTop = cy - 12;
  const yBase = cy + 44;
  p.push(centreLineH(cy, x0 - 24, x1 + 24));
  p.push(`    <rect x="${F(x0)}" y="${F(yTop)}" width="${F(x1 - x0)}" height="${F(yBase - yTop)}" rx="4" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.75" stroke-width="1.3"/>`);
  p.push(`    <g fill="#94A3B8" stroke="${BLUE}" stroke-opacity="0.85" stroke-width="1.1">
      ${[0, 1, 2, 3]
        .map((i) => {
          const tx = x0 + 8 + i * 44;
          return `<rect x="${F(tx)}" y="${F(yTop - 26)}" width="36" height="26" rx="2"/>`;
        })
        .join('\n      ')}
    </g>`);
  p.push(`    <g stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.8">
      ${[0, 1, 2, 3]
        .map((i) => {
          const tx = x0 + 8 + i * 44;
          return `<path d="M${F(tx)} ${F(yTop - 26)}L${F(tx + 36)} ${F(yTop)}M${F(tx + 36)} ${F(yTop - 26)}L${F(tx)} ${F(yTop)}"/>`;
        })
        .join('\n      ')}
    </g>`);
  p.push(`    <g fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.7" stroke-width="1">
      <rect x="${F(x0 + 18)}" y="${F(cy + 4)}" width="46" height="13" rx="6"/>
      <rect x="${F(x1 - 64)}" y="${F(cy + 4)}" width="46" height="13" rx="6"/>
    </g>`);
  p.push(lead(x0 + 30, yTop - 26, x0 + 4, yTop - 54, 'CARBIDE TIP TO DRAWING', cx - 140, yTop - 58, 'start'));
  p.push(lead(x1 - 20, yBase, x1 - 24, yBase + 32, 'BRAZE LINE', cx + 140, yBase + 36, 'end'));
  return p.join('\n');
}

/** Carbide insert plate, plan view. */
function carbideInsert(cx, cy) {
  const p = [];
  const s = 62;
  p.push(centreLineV(cx, cy - s - 26, cy + s + 26));
  p.push(centreLineH(cy, cx - s - 26, cx + s + 26));
  p.push(`    <rect x="${F(cx - s)}" y="${F(cy - s)}" width="${F(s * 2)}" height="${F(s * 2)}" rx="6" fill="url(#steel)" stroke="${BLUE}" stroke-opacity="0.8" stroke-width="1.5"/>`);
  p.push(`    <rect x="${F(cx - s + 14)}" y="${F(cy - s + 14)}" width="${F(s * 2 - 28)}" height="${F(s * 2 - 28)}" rx="3" fill="none" stroke="${BLUE}" stroke-opacity="0.45" stroke-width="0.9"/>`);
  p.push(`    <circle cx="${F(cx)}" cy="${F(cy)}" r="13" fill="#EEF2F7" stroke="${BLUE}" stroke-opacity="0.8" stroke-width="1.2"/>`);
  p.push(lead(cx + s * 0.72, cy - s * 0.72, cx + s * 0.5, cy - s * 0.5, 'CUTTING EDGE', cx + 140, cy - s * 0.76, 'end'));
  p.push(lead(cx - s, cy + 16, cx - s - 18, cy + 44, 'INSERT SIZE TO DRAWING', cx - 140, cy + 48, 'start'));
  return p.join('\n');
}

/* ── sheet assembly ───────────────────────────────────────────────────────── */

/**
 * Shape-axis sheet: three framed profile panels side by side.
 * `spec.panels` is an array of { tag, draw(cx, cy), label, note }.
 */
function shapeSheet(spec) {
  const head = `  <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace" fill="${BLUE}">
    <text x="46" y="58" font-size="17" letter-spacing="2.2" fill-opacity="1" font-weight="700">${esc(spec.heading)}</text>
    <text x="46" y="80" font-size="11" letter-spacing="1.2" fill-opacity="0.95">${esc(spec.subheading)}</text>
  </g>`;

  const panels = spec.panels
    .map((panel, i) => {
      const frame = PANELS[i];
      const cx = frame.x + frame.w / 2;
      const cy = PANEL_TOP + PANEL_H / 2 - 10;
      return `  <g>
${panelFrame(frame.x, frame.w, panel.tag)}
    <g>
${panel.draw(cx, cy)}
    </g>
${caption(panel.label, panel.note, cx, PANEL_TOP + PANEL_H + 26)}
  </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 576" width="1024" height="576" role="img" aria-label="${esc(spec.aria)}">
${DEFS}
${CHROME}
${head}
${panels}
${titleBlock(spec.titleBlock)}
</svg>
`;
}

function titleBlock(industry) {
  return `  <g>
    <rect x="676" y="452" width="320" height="86" fill="#FFFFFF" fill-opacity="0.9" stroke="${BLUE}" stroke-opacity="1" stroke-width="1.3"/>
    <path d="M676 478H996M676 508H996M836 478V538" stroke="${BLUE}" stroke-opacity="0.8" stroke-width="1.1"/>
    <g font-family="ui-monospace, monospace" fill="${BLUE}">
      <text x="686" y="470" font-size="11" letter-spacing="1.2" fill-opacity="1" font-weight="700">DRAWING</text>
      <text x="686" y="497" font-size="15" letter-spacing="0.8" fill-opacity="1" font-weight="700">${esc(industry.toUpperCase())}</text>
      <text x="846" y="470" font-size="11" letter-spacing="1.2" fill-opacity="1" font-weight="700">SCALE</text>
      <text x="846" y="497" font-size="15" letter-spacing="0.8" fill-opacity="1" font-weight="700">NTS</text>
      <text x="686" y="531" font-size="11" letter-spacing="1" fill-opacity="1" font-weight="700">GRADES</text>
      <text x="746" y="531" font-size="12" letter-spacing="0.6" fill-opacity="1">D2 · SKD11</text>
      <text x="846" y="531" font-size="12" letter-spacing="0.6" fill-opacity="1">M2 HSS · CARBIDE</text>
    </g>
  </g>

  <g font-family="ui-monospace, monospace" fill="${BLUE}">
    <text x="46" y="470" font-size="13" letter-spacing="1.2" fill-opacity="1" font-weight="700">NOTES</text>
    <text x="46" y="490" font-size="12" letter-spacing="0.2" fill-opacity="1">1. GEOMETRY SHOWN IS THE PRODUCTION FORM — NOT A STOCK SIZE.</text>
    <text x="46" y="508" font-size="12" letter-spacing="0.2" fill-opacity="1">2. FINAL SIZE, ANGLE, HARDNESS AND TOLERANCE ARE CONFIRMED FROM THE DRAWING.</text>
    <text x="46" y="526" font-size="12" letter-spacing="0.2" fill-opacity="1">3. GRAPHICAL CONTENT ONLY — NO INVENTORY DIMENSION IS PUBLISHED ON THIS SHEET.</text>
  </g>`;
}

function sheet(spec) {
  const head = `  <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace" fill="${BLUE}">
    <text x="46" y="58" font-size="17" letter-spacing="2.2" fill-opacity="1" font-weight="700">${esc(spec.heading)}</text>
    <text x="46" y="80" font-size="11" letter-spacing="1.2" fill-opacity="0.95">${esc(spec.subheading)}</text>
  </g>`;

  const views = [
    roundView(spec.viewA.kind, 212, 222, 96, spec.viewA.label, spec.viewA.note),
    roundView(spec.viewB.kind, 524, 222, 96, spec.viewB.label, spec.viewB.note),
    stripView(spec.viewC.kind, 690, 930, spec.viewC.label, spec.viewC.note),
  ].join('\n');

  const aria = esc(spec.aria);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 576" width="1024" height="576" role="img" aria-label="${aria}">
${DEFS}
${CHROME}
${head}
${views}
${titleBlock(spec.titleBlock)}
</svg>
`;
}


/* ── the 14 industry sheets ───────────────────────────────────────────────── */

const SPECS_A = [
  {
    slug: 'packaging',
    titleBlock: 'PACKAGING',
    heading: 'PACKAGING LINE BLADES — GENERAL ARRANGEMENT',
    subheading:
      'ALL DIMENSIONS PER BUYER DRAWING · MATERIAL GRADE, HARDNESS AND EDGE PREP CONFIRMED BEFORE PRODUCTION',
    aria:
      'Technical CAD blueprint of packaging blade geometries: a rotary form-fill-seal knife, a circular film slitter disc and a straight pouch knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'rotary', label: 'VIEW A · ROTARY FFS KNIFE', note: 'DRIVE SLOT / BORE TO DRAWING' },
    viewB: { kind: 'disc', label: 'VIEW B · FILM SLITTER DISC', note: 'BOLT CIRCLE / CENTRE BORE TO DRAWING' },
    viewC: { kind: 'straight', label: 'VIEW C · POUCH KNIFE', note: 'MOUNTING SLOTS TO DRAWING' },
  },
  {
    slug: 'paper-cutting',
    titleBlock: 'PAPER CUTTING',
    heading: 'PAPER & PULP CONVERTING BLADES — GENERAL ARRANGEMENT',
    subheading:
      'SHEETER, REWINDER, TRIMMER AND ROLL-CUTTER FORMS · ALL DIMENSIONS PER BUYER DRAWING',
    aria:
      'Technical CAD blueprint of paper cutting blade geometries: a slitter disc, a toothed trimmer disc and a tapered guillotine paper knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'disc', label: 'VIEW A · SLITTER DISC', note: 'CENTRE BORE TO DRAWING' },
    viewB: { kind: 'toothed', label: 'VIEW B · TRIMMER DISC', note: 'TOOTH COUNT TO DRAWING' },
    viewC: { kind: 'tapered', label: 'VIEW C · GUILLOTINE KNIFE', note: 'TAPER / MOUNTING TO DRAWING' },
  },
  {
    slug: 'food-processing',
    titleBlock: 'FOOD PROCESSING',
    heading: 'FOOD PROCESSING BLADES — GENERAL ARRANGEMENT',
    subheading:
      'SLICING, PORTIONING AND DICING FORMS · EDGE FINISH AND CLEANING REGIME CONFIRMED BEFORE PRODUCTION',
    aria:
      'Technical CAD blueprint of food processing blade geometries: a slicing disc, a band knife coil and a straight portioning knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'disc', label: 'VIEW A · SLICING DISC', note: 'SLOT PROFILE TO DRAWING' },
    viewB: { kind: 'coil', label: 'VIEW B · BAND KNIFE COIL', note: 'STRIP THICKNESS TO DRAWING' },
    viewC: { kind: 'straight', label: 'VIEW C · PORTIONING KNIFE', note: 'MOUNTING SLOTS TO DRAWING' },
  },
  {
    slug: 'rubber-tire',
    titleBlock: 'RUBBER & TIRE',
    heading: 'RUBBER & TIRE PROCESSING BLADES — GENERAL ARRANGEMENT',
    subheading:
      'SHOCK-LOADED CUTTING FORMS · EDGE GEOMETRY AND GRADE MATCHED TO THE MATERIAL',
    aria:
      'Technical CAD blueprint of rubber and tire processing blade geometries: a tire cutter disc, a toothed shredder disc and a hooked shredder blade, all dimensioned to the buyer drawing.',
    viewA: { kind: 'disc', label: 'VIEW A · TIRE CUTTER DISC', note: 'BORE / KEYWAY TO DRAWING' },
    viewB: { kind: 'saw', label: 'VIEW B · SHREDDER DISC', note: 'TOOTH PROFILE TO DRAWING' },
    viewC: { kind: 'hook', label: 'VIEW C · HOOKED SHREDDER BLADE', note: 'HOOK DEPTH TO DRAWING' },
  },
  {
    slug: 'textile-nonwoven',
    titleBlock: 'TEXTILE & NON-WOVEN',
    heading: 'TEXTILE & NON-WOVEN CUTTING BLADES — GENERAL ARRANGEMENT',
    subheading:
      'CROSS-CUTTER, SLITTER AND FIBRE CUTTING FORMS · EDGE GEOMETRY MATCHED TO THE WEB',
    aria:
      'Technical CAD blueprint of textile and non-woven cutting blade geometries: a round cross-cut knife, a toothed slitter disc and a straight fibre cutting knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'disc', label: 'VIEW A · ROUND CROSS-CUT KNIFE', note: 'BORE TO DRAWING' },
    viewB: { kind: 'toothed', label: 'VIEW B · SLITTER DISC', note: 'TOOTH COUNT TO DRAWING' },
    viewC: { kind: 'straight', label: 'VIEW C · FIBRE CUTTING KNIFE', note: 'MOUNTING SLOTS TO DRAWING' },
  },
  {
    slug: 'meat-poultry',
    titleBlock: 'MEAT & POULTRY',
    heading: 'MEAT & POULTRY PROCESSING BLADES — GENERAL ARRANGEMENT',
    subheading:
      'PORTIONING, DEBONING AND CUTTING-LINE FORMS · EDGE AND GRADE SET FOR THE CLEANING REGIME',
    aria:
      'Technical CAD blueprint of meat and poultry processing blade geometries: a portioning disc, a straight cutting-line knife and a hook comb deboning knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'disc', label: 'VIEW A · PORTIONING DISC', note: 'SLOT PROFILE TO DRAWING' },
    viewB: { kind: 'straight', label: 'VIEW B · CUTTING-LINE KNIFE', note: 'MOUNTING SLOTS TO DRAWING' },
    viewC: { kind: 'hook', label: 'VIEW C · COMB DEBONING KNIFE', note: 'HOOK DEPTH TO DRAWING' },
  },
  {
    slug: 'plastic-cutting',
    titleBlock: 'PLASTIC CUTTING',
    heading: 'PLASTIC CUTTING & RECYCLING BLADES — GENERAL ARRANGEMENT',
    subheading:
      'GRANULATOR, SHREDDER AND SHEET-LINE FORMS · EDGE AND GRADE MATCHED TO THE POLYMER',
    aria:
      'Technical CAD blueprint of plastic cutting blade geometries: a granulator rotor, a segmented shredder disc and a straight plastic film knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'rotor', label: 'VIEW A · GRANULATOR ROTOR', note: 'CENTRAL BORE TO DRAWING' },
    viewB: { kind: 'segmented', label: 'VIEW B · SEGMENTED SHREDDER DISC', note: 'SEGMENT / HUB BOLT RING' },
    viewC: { kind: 'straight', label: 'VIEW C · PLASTIC FILM KNIFE', note: 'MOUNTING SLOTS TO DRAWING' },
  },
];

const SPECS_B = [
  {
    slug: 'metalworking',
    titleBlock: 'METALWORKING',
    heading: 'METALWORKING BLADES — GENERAL ARRANGEMENT',
    subheading:
      'SHEAR, COIL-SLITTING AND FOIL-CUTTING FORMS · GRADE AND GEOMETRY MATCHED TO THE MATERIAL',
    aria:
      'Technical CAD blueprint of metalworking blade geometries: a coil slitting disc, an open-centre ring knife and a tapered shear knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'disc', label: 'VIEW A · COIL SLITTING DISC', note: 'BORE TO DRAWING' },
    viewB: { kind: 'annular', label: 'VIEW B · OPEN-CENTRE RING KNIFE', note: 'BORE Ø TO DRAWING' },
    viewC: { kind: 'tapered', label: 'VIEW C · SHEAR KNIFE', note: 'TAPER / MOUNTING TO DRAWING' },
  },
  {
    slug: 'leather-cutting',
    titleBlock: 'LEATHER CUTTING',
    heading: 'LEATHER CUTTING BLADES — GENERAL ARRANGEMENT',
    subheading:
      'SPLITTING, SKIVING AND CUTTING FORMS · EDGE GEOMETRY SET FOR THE HIDE THICKNESS',
    aria:
      'Technical CAD blueprint of leather cutting blade geometries: a round leather cutter, a skiving wedge knife and a straight splitting knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'disc', label: 'VIEW A · ROUND LEATHER CUTTER', note: 'BORE TO DRAWING' },
    viewB: { kind: 'wedge', label: 'VIEW B · SKIVING WEDGE KNIFE', note: 'BEVEL ANGLE TO DRAWING' },
    viewC: { kind: 'straight', label: 'VIEW C · SPLITTING KNIFE', note: 'MOUNTING SLOTS TO DRAWING' },
  },
  {
    slug: 'divider-machine',
    titleBlock: 'DIVIDER MACHINE',
    heading: 'DIVIDER MACHINE BLADES — GENERAL ARRANGEMENT',
    subheading:
      'DIVIDING AND LANE-SEPARATING FORMS · EDGE GEOMETRY, THICKNESS AND MOUNTING TO THE MACHINE',
    aria:
      'Technical CAD blueprint of divider machine blade geometries: a dividing disc, a straight lane separator and a tapered splitting knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'disc', label: 'VIEW A · DIVIDING DISC', note: 'BORE TO DRAWING' },
    viewB: { kind: 'straight', label: 'VIEW B · LANE SEPARATOR', note: 'MOUNTING SLOTS TO DRAWING' },
    viewC: { kind: 'tapered', label: 'VIEW C · SPLITTING KNIFE', note: 'TAPER TO DRAWING' },
  },
  {
    slug: 'carton-cutting',
    titleBlock: 'CARTON CUTTING',
    heading: 'CARTON CUTTING BLADES — GENERAL ARRANGEMENT',
    subheading:
      'ERECTING, SLOTTING AND CUTTING FORMS · GEOMETRY GROUND TO THE MACHINE AND THE BOARD',
    aria:
      'Technical CAD blueprint of carton cutting blade geometries: a carton cutting disc, a straight slotting blade and a tapered erector blade, all dimensioned to the buyer drawing.',
    viewA: { kind: 'disc', label: 'VIEW A · CARTON CUTTING DISC', note: 'BORE TO DRAWING' },
    viewB: { kind: 'straight', label: 'VIEW B · SLOTTING BLADE', note: 'MOUNTING SLOTS TO DRAWING' },
    viewC: { kind: 'tapered', label: 'VIEW C · ERECTOR BLADE', note: 'TAPER TO DRAWING' },
  },
  {
    slug: 'cardboard',
    titleBlock: 'CARDBOARD',
    heading: 'CARDBOARD & CORRUGATED BLADES — GENERAL ARRANGEMENT',
    subheading:
      'SLITTING, SCORING AND CROSS-CUT FORMS · GEOMETRY GROUND TO THE MACHINE AND THE BOARD GRADE',
    aria:
      'Technical CAD blueprint of cardboard cutting blade geometries: a corrugated slitting disc, a toothed cross-cut disc and a straight board trimming knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'disc', label: 'VIEW A · CORRUGATED SLITTING DISC', note: 'BORE TO DRAWING' },
    viewB: { kind: 'toothed', label: 'VIEW B · CROSS-CUT DISC', note: 'TOOTH COUNT TO DRAWING' },
    viewC: { kind: 'straight', label: 'VIEW C · BOARD TRIM KNIFE', note: 'MOUNTING SLOTS TO DRAWING' },
  },
  {
    slug: 'lithium-electrode',
    titleBlock: 'LITHIUM ELECTRODE',
    heading: 'LITHIUM ELECTRODE SLITTING BLADES — GENERAL ARRANGEMENT',
    subheading:
      'COATED-FOIL SLITTING AND SPLITTING FORMS · BURR-FREE EDGE FINISH SET FROM THE MACHINE SETUP',
    aria:
      'Technical CAD blueprint of lithium electrode blade geometries: an electrode slitting disc, an open-centre splitting ring knife and a straight coated foil knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'disc', label: 'VIEW A · ELECTRODE SLITTING DISC', note: 'BORE TO DRAWING' },
    viewB: { kind: 'annular', label: 'VIEW B · SPLITTING RING KNIFE', note: 'BORE Ø TO DRAWING' },
    viewC: { kind: 'straight', label: 'VIEW C · COATED FOIL KNIFE', note: 'MOUNTING SLOTS TO DRAWING' },
  },
  {
    slug: 'wood-garden',
    titleBlock: 'WOOD & GARDEN',
    heading: 'WOOD & GARDEN MACHINERY BLADES — GENERAL ARRANGEMENT',
    subheading:
      'SAW, MOWING AND CHIPPING FORMS · TOOTH OR EDGE PROFILE MATCHED TO THE MATERIAL',
    aria:
      'Technical CAD blueprint of wood and garden blade geometries: a circular saw blade, a toothed mower disc and a hooked chipper knife, all dimensioned to the buyer drawing.',
    viewA: { kind: 'saw', label: 'VIEW A · CIRCULAR SAW BLADE', note: 'BORE / ARBOR TO DRAWING' },
    viewB: { kind: 'toothed', label: 'VIEW B · MOWER DISC', note: 'TOOTH PROFILE TO DRAWING' },
    viewC: { kind: 'hook', label: 'VIEW C · CHIPPER KNIFE', note: 'HOOK DEPTH TO DRAWING' },
  },
];

const SPECS = [...SPECS_A, ...SPECS_B];

/* ── the 4 shape-axis sheets ──────────────────────────────────────────────── */

const SHAPE_SPECS = [
  {
    slug: 'pointed-tip',
    titleBlock: 'POINTED TIP',
    heading: 'POINTED TIP BLADES — GENERAL ARRANGEMENT',
    subheading:
      'PIERCING, PUNCHING AND INSERTION FORMS · TIP ANGLE, RELIEF AND EDGE RADIUS TAKEN FROM THE DRAWING',
    aria:
      'Technical CAD blueprint of pointed tip blade geometries: a pointed piercing tip blade, a rotary punch disc with three points and a pointed slitter knife, all dimensioned to the buyer drawing.',
    panels: [
      {
        tag: 'VIEW A · POINTED PIERCING BLADE',
        draw: (cx, cy) => pointedTipBlade(cx, cy),
        label: 'POINTED TIP BLADE',
        note: 'TIP ANGLE / RELIEF TO DRAWING',
      },
      {
        tag: 'VIEW B · ROTARY PUNCH DISC',
        draw: (cx, cy) => piercePunchDisc(cx, cy, 92),
        label: 'ROTARY PUNCH DISC',
        note: 'POINT PROFILE / BORE TO DRAWING',
      },
      {
        tag: 'VIEW C · POINTED SLITTER KNIFE',
        draw: (cx, cy) => pointedSlitterStrip(cx, cy, 110),
        label: 'POINTED SLITTER KNIFE',
        note: 'POINT RADIUS TO DRAWING',
      },
    ],
  },
  {
    slug: 'razor',
    titleBlock: 'RAZOR',
    heading: 'INDUSTRIAL RAZOR BLADES — GENERAL ARRANGEMENT',
    subheading:
      'SINGLE-EDGE AND DOUBLE-EDGE RAZOR FORMS · EDGE THICKNESS, BEVEL AND CORNER RADIUS FROM THE DRAWING',
    aria:
      'Technical CAD blueprint of industrial razor blade geometries: a single-edge razor blade, a double-edge razor blade and a razor slitter disc with insert slots, all dimensioned to the buyer drawing.',
    panels: [
      {
        tag: 'VIEW A · SINGLE-EDGE RAZOR',
        draw: (cx, cy) => razorBlade(cx, cy, 1),
        label: 'SINGLE-EDGE RAZOR',
        note: 'EDGE THICKNESS TO DRAWING',
      },
      {
        tag: 'VIEW B · DOUBLE-EDGE RAZOR',
        draw: (cx, cy) => razorBlade(cx, cy, 2),
        label: 'DOUBLE-EDGE RAZOR',
        note: 'BEVEL / CORNER RADIUS TO DRAWING',
      },
      {
        tag: 'VIEW C · RAZOR SLITTER DISC',
        draw: (cx, cy) => razorSlitterDisc(cx, cy, 92),
        label: 'RAZOR SLITTER DISC',
        note: 'INSERT SLOT / BORE TO DRAWING',
      },
    ],
  },
  {
    slug: 'saw',
    titleBlock: 'SAW',
    heading: 'SAW BLADES & TOOTHED KNIVES — GENERAL ARRANGEMENT',
    subheading:
      'CIRCULAR, BAND AND SEGMENTED SAW FORMS · TOOTH PROFILE, PITCH AND SET MATCHED TO THE MATERIAL',
    aria:
      'Technical CAD blueprint of saw blade geometries: a circular saw blade with gullet teeth, a band saw blade and a segmented carbide-tipped saw blade, all dimensioned to the buyer drawing.',
    panels: [
      {
        tag: 'VIEW A · CIRCULAR SAW BLADE',
        draw: (cx, cy) => sawBladeDisc(cx, cy, 92),
        label: 'CIRCULAR SAW BLADE',
        note: 'TOOTH PROFILE / ARBOR TO DRAWING',
      },
      {
        tag: 'VIEW B · BAND SAW BLADE',
        draw: (cx, cy) => bandSawStrip(cx, cy, 108),
        label: 'BAND SAW BLADE',
        note: 'GULLET PROFILE TO DRAWING',
      },
      {
        tag: 'VIEW C · SEGMENTED SAW BLADE',
        draw: (cx, cy) => segmentedSawStrip(cx, cy, 108),
        label: 'SEGMENTED SAW BLADE',
        note: 'CARBIDE TIP TO DRAWING',
      },
    ],
  },
  {
    slug: 'carbide',
    titleBlock: 'CARBIDE',
    heading: 'CARBIDE KNIVES & CARBIDE-TIPPED BLADES — GENERAL ARRANGEMENT',
    subheading:
      'SOLID CARBIDE, BRAZED-TIP AND INSERT FORMS · GRADE, EDGE GEOMETRY AND TIP SIZE CONFIRMED PER APPLICATION',
    aria:
      'Technical CAD blueprint of carbide knife geometries: a solid carbide knife, a carbide-tipped holder with brazed tips and a carbide insert plate, all dimensioned to the buyer drawing.',
    panels: [
      {
        tag: 'VIEW A · SOLID CARBIDE KNIFE',
        draw: (cx, cy) => carbideSolidKnife(cx, cy),
        label: 'SOLID CARBIDE KNIFE',
        note: 'EDGE RADIUS / BORE TO DRAWING',
      },
      {
        tag: 'VIEW B · CARBIDE-TIPPED HOLDER',
        draw: (cx, cy) => carbideTipHolder(cx, cy),
        label: 'CARBIDE-TIPPED HOLDER',
        note: 'TIP SIZE / BRAZE LINE',
      },
      {
        tag: 'VIEW C · CARBIDE INSERT',
        draw: (cx, cy) => carbideInsert(cx, cy),
        label: 'CARBIDE INSERT',
        note: 'INSERT SIZE TO DRAWING',
      },
    ],
  },
];

/* ── write ────────────────────────────────────────────────────────────────── */

let written = 0;
for (const spec of SPECS) {
  const file = join(OUT_DIR, `axis-${spec.slug}-blueprint.svg`);
  writeFileSync(file, boost(sheet(spec)), 'utf8');
  written++;
  console.log(`[axis-blueprints] ${spec.slug} -> ${file}`);
}

for (const spec of SHAPE_SPECS) {
  const file = join(OUT_DIR, `axis-${spec.slug}-blueprint.svg`);
  writeFileSync(file, boost(shapeSheet(spec)), 'utf8');
  written++;
  console.log(`[axis-blueprints] ${spec.slug} -> ${file}`);
}
console.log(`[axis-blueprints] written=${written}`);
