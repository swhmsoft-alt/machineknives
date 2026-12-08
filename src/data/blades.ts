// src/data/blades.ts
// ─────────────────────────────────────────────────────────────────────────────
// Data layer for the "Blades by Shape" + "Blades by Industry" module on
// /products/.
//
// Two axes, one source of truth for the URLs:
//
//   Blades by Shape    — 8 geometry families (the primary visual axis).
//   Blades by Industry — 14 application sectors (the secondary, text axis).
//
// URL CLOSURE
// -----------
// Every `url` in this file is taken from PRODUCT_NAV_GROUPS in
// ./_product-nav.ts — the same taxonomy the header mega-panel uses. Those
// routes already exist in dist/sitemap-0.xml, so this module introduces
// **no new URL** and cannot drift away from the navigation. If a title is
// missing from the nav data the module throws at build time instead of
// silently rendering a dead link.
//
// VISUALS
// -------
// The shape axis is rendered as a technical CAD blueprint vector
// (~/components/ui/BladeBlueprint.astro), not a photograph: `blueprint`
// selects the drawing. The industry axis uses a Tabler line icon.
//
// All values are drawn from data already published on this site — no new
// tolerances, diameters or lead times are invented here.
// ─────────────────────────────────────────────────────────────────────────────

import { PRODUCT_NAV_GROUPS, type ProductNavIcon, type ShapeGlyph } from './_product-nav';

export interface ShapeBlade {
  /** Display title, rendered as the card heading (H3). */
  title: string;
  /** Canonical existing route (trailing slash). */
  url: string;
  /** Monospace parameter badges rendered under the title. */
  specs: string[];
  /** One-line application note rendered at the card foot. */
  description: string;
  /** Key of the technical CAD blueprint drawing (see BladeBlueprint.astro). */
  blueprint: ShapeGlyph;
}

export interface IndustryBlade {
  /** Display title, rendered as the nameplate heading (H3). */
  title: string;
  /** Canonical existing route (trailing slash). */
  url: string;
  /** One-line description of the core blade types used in this sector. */
  description: string;
  /** Tabler line icon name (verified against @iconify-json/tabler). */
  icon: ProductNavIcon;
}

/** Collect the `text -> href` pairs of one nav group. */
function hrefMap(kind: 'shape' | 'industry'): Map<string, string> {
  const group = PRODUCT_NAV_GROUPS.find((g) => g.kind === kind);
  const map = new Map<string, string>();
  for (const entry of group?.entries ?? []) {
    if (entry.href) map.set(entry.text, entry.href);
  }
  return map;
}

const SHAPE_HREF = hrefMap('shape');
const INDUSTRY_HREF = hrefMap('industry');

/**
 * Resolve a title to its route. Throws at build time when the navigation
 * taxonomy and this module disagree — a missing route is a build error,
 * never a broken link in production.
 */
function resolve(map: Map<string, string>, title: string): string {
  const href = map.get(title);
  if (!href) {
    throw new Error(`[blades] no existing route registered for "${title}" in _product-nav.ts`);
  }
  return href;
}

/** Blueprint + copy for the 8 geometry families. */
const SHAPE_META: ReadonlyArray<Omit<ShapeBlade, 'url'>> = [
  {
    title: 'Circular Blades',
    specs: ['OD 60–600 mm', 'Parallelism ≤ 0.01 mm'],
    description: 'Slitting and cutting circular knives for paper, film, foil and tape.',
    blueprint: 'disc',
  },
  {
    title: 'Straight Blades',
    specs: ['Length up to 3 m', 'Single / Double-bevel'],
    description: 'Top blades for slitting, sheeting and converting lines.',
    blueprint: 'straight',
  },
  {
    title: 'Pointed Tip',
    specs: ['Point Geometry', 'To Your Drawing'],
    description: 'Pointed-tip blades for cut-off, trimming and specialty stations.',
    blueprint: 'pointed',
  },
  {
    title: 'Industrial Razor Blades',
    specs: ['M2 HSS', 'Four-edge Reversible'],
    description: 'Reversible razor blades for high-volume slitting and trimming duty.',
    blueprint: 'razor',
  },
  {
    title: 'Saw Blades',
    specs: ['6–32 TPI', 'Custom Tooth Profiles'],
    description: 'Saw blades for board, timber and non-woven with custom tooth profiles.',
    blueprint: 'saw',
  },
  {
    title: 'Toothed & Serrated',
    specs: ['Tear-strip', 'Perforating / Cut-to-length'],
    description: 'Toothed blades for tear-strips, perforations and cut-to-length work.',
    blueprint: 'serrated',
  },
  {
    title: 'Carbide Knives',
    specs: ['YG6X / YG8X', 'Tolerance ±0.005 mm'],
    description: 'Tungsten carbide knives for abrasive, high-wear cutting of film and board.',
    blueprint: 'carbide',
  },
  {
    title: 'Granulator Blades',
    specs: ['Rotor & Stator', 'Four-edge Reversible'],
    description: 'Rotor and stator knives for plastics granulators and shredders.',
    blueprint: 'rotor',
  },
];

/** Icon + copy for the 14 application sectors. */
const INDUSTRY_META: ReadonlyArray<Omit<IndustryBlade, 'url' | 'description'>> = [
  { title: 'Packaging', icon: 'tabler:package' },
  { title: 'Paper Cutting', icon: 'tabler:file-text' },
  { title: 'Food Processing', icon: 'tabler:meat' },
  { title: 'Rubber & Tire', icon: 'tabler:circle-dot' },
  { title: 'Textile & Non-woven', icon: 'tabler:shirt' },
  { title: 'Meat & Poultry', icon: 'tabler:meat-off' },
  { title: 'Plastic Cutting', icon: 'tabler:box' },
  { title: 'Metalworking', icon: 'tabler:tools' },
  { title: 'Leather Cutting', icon: 'tabler:shoe' },
  { title: 'Divider Machine Blade', icon: 'tabler:scissors' },
  { title: 'Carton Cutting', icon: 'tabler:cube' },
  { title: 'Cardboard', icon: 'tabler:layout-grid' },
  { title: 'Lithium Electrode', icon: 'tabler:battery' },
  { title: 'Wood & Garden', icon: 'tabler:settings' },
];

/** The 8 shape families, with their canonical existing route. */
export const bladesByShape: ReadonlyArray<ShapeBlade> = SHAPE_META.map((entry) => ({
  ...entry,
  url: resolve(SHAPE_HREF, entry.title),
}));

/**
 * The 14 application sectors. The description is the one-line blade-type
 * summary published by the nav taxonomy for that sector.
 */
export const bladesByIndustry: ReadonlyArray<IndustryBlade> = INDUSTRY_META.map((entry) => {
  const navEntry = PRODUCT_NAV_GROUPS.find((g) => g.kind === 'industry')?.entries.find((e) => e.text === entry.title);
  return {
    ...entry,
    url: resolve(INDUSTRY_HREF, entry.title),
    description: navEntry?.spec ?? '',
  };
});
