// src/data/_product-nav.ts
// ─────────────────────────────────────────────────────────────────────────────
// Two-dimension taxonomy for the "Products" dropdown in the top bar.
//
// The catalogue axis (/products/<category>/) only answers "which blade family
// does the factory make?". A buyer, however, arrives with one of two
// questions:
//
//   Blades By Shape    — "I need a circular / straight / toothed blade."
//   Blades By Industry — "I cut corrugated board / textile / rubber."
//
// This module carries BOTH axes as pure data, so the header stays a thin
// view layer.
//
// Design rules honoured here
// -------------------------
//   • Strict data–view separation: no markup, no prose outside the records.
//   • TEXT ONLY for the new entries. No new pages, no new routes, no new
//     URLs are introduced by this file. An entry without `href` is rendered
//     as a non-clickable label (a `<span>`), never as `href="#"`.
//   • The five catalogue categories that already exist keep their existing
//     URLs, generated through buildCategoryHref() so no path is hardcoded.
//   • The 'custom' category is not repeated: /custom/ is owned by the
//     "Custom Engineering" top-level entry (see src/navigation.ts).
// ─────────────────────────────────────────────────────────────────────────────

import { buildCategoryHref } from '~/utils/products';
import { getPermalink } from '~/utils/permalinks';

/**
 * Geometric line-art glyphs for the "Blades By Shape" cards.
 *
 * These are intentionally schematic silhouettes, not photographs: they carry
 * the shape of the blade (disc, flat blade, toothed edge, …) without
 * implying a specific product photo. The actual drawing is rendered by the
 * view layer from this key.
 */
export type ShapeGlyph = 'disc' | 'straight' | 'pointed' | 'razor' | 'saw' | 'serrated' | 'carbide' | 'rotor';

/**
 * Tabler icon names used by this menu.
 *
 * The union is closed on purpose: `astro-icon`'s `name` prop is typed
 * against the generated `virtual:astro-icon` module, so a plain `string`
 * would not type-check. Every name below is verified to exist in
 * `@iconify-json/tabler`.
 */
export type ProductNavIcon =
  | 'tabler:package'
  | 'tabler:file-text'
  | 'tabler:meat'
  | 'tabler:meat-off'
  | 'tabler:circle-dot'
  | 'tabler:shirt'
  | 'tabler:box'
  | 'tabler:tools'
  | 'tabler:shoe'
  | 'tabler:scissors'
  | 'tabler:cube'
  | 'tabler:layout-grid'
  | 'tabler:battery'
  | 'tabler:settings'
  | 'tabler:arrow-right';

/** One row of the dropdown: a label plus, optionally, an existing route. */
export interface ProductNavEntry {
  /** Anchor / label text rendered in the dropdown. */
  text: string;
  /**
   * Existing site route. When absent the entry is plain text and is NOT
   * rendered as a link (no '#' placeholder, no empty anchor).
   */
  href?: string;
  /** One-line technical parameter summary shown under the card title. */
  spec?: string;
  /** Geometric line-art key — used by the shape cards. */
  glyph?: ShapeGlyph;
  /** Tabler line icon — used by the industry list. */
  icon?: ProductNavIcon;
}

/** The call-to-action block rendered at the foot of a group. */
export interface ProductNavCta {
  /** Label of the CTA. */
  text: string;
  /** Existing site route (absolute path, trailing slash). */
  href: string;
  /** Tabler icon rendered inside the CTA. */
  icon: ProductNavIcon;
}

/** One dimension of the taxonomy (shape or industry) with its entries. */
export interface ProductNavGroup {
  /** Which visual treatment the group uses in the panel. */
  kind: 'shape' | 'industry';
  /** Column heading shown above the entries. */
  label: string;
  /** Ordered entries of this dimension. */
  entries: ProductNavEntry[];
  /** Optional blue call-to-action rendered below the group. */
  cta?: ProductNavCta;
  /** Optional "View All →" link rendered at the foot of the group. */
  viewAll?: { text: string; href: string };
}

/**
 * The two product dimensions, rendered as two columns on desktop and as two
 * stacked groups in the mobile drawer.
 */
export const PRODUCT_NAV_GROUPS: ProductNavGroup[] = [
  {
    kind: 'shape',
    label: 'Blades By Shape',
    entries: [
      {
        text: 'Circular Blades',
        href: buildCategoryHref('circular'),
        spec: 'OD 60–600 mm · parallelism ≤ 0.01 mm',
        glyph: 'disc',
      },
      {
        text: 'Straight Blades',
        href: buildCategoryHref('straight'),
        spec: 'Length up to 3 m · single or double-bevel',
        glyph: 'straight',
      },
      {
        text: 'Pointed Tip',
        spec: 'Point geometry to your drawing',
        glyph: 'pointed',
      },
      {
        text: 'Industrial Razor Blades',
        spec: 'M2 HSS · four-edge reversible',
        glyph: 'razor',
      },
      {
        text: 'Saw Blades',
        spec: '6–32 TPI · custom tooth profiles',
        glyph: 'saw',
      },
      {
        text: 'Toothed & Serrated',
        href: buildCategoryHref('serrated'),
        spec: 'Tear-strip, perforating, cut-to-length',
        glyph: 'serrated',
      },
      {
        text: 'Carbide Knives',
        spec: 'YG6X / YG8X · ±0.005 mm',
        glyph: 'carbide',
      },
      {
        text: 'Granulator Blades',
        href: buildCategoryHref('granulator'),
        spec: 'Rotor and stator · four-edge reversible',
        glyph: 'rotor',
      },
    ],
    cta: {
      text: 'Custom OEM',
      href: getPermalink('/custom'),
      icon: 'tabler:settings',
    },
    viewAll: { text: 'All Products', href: getPermalink('/products') },
  },
  {
    kind: 'industry',
    label: 'Blades By Industry',
    entries: [
      { text: 'Packaging', icon: 'tabler:package' },
      { text: 'Paper Cutting', icon: 'tabler:file-text' },
      { text: 'Food Processing', icon: 'tabler:meat' },
      { text: 'Rubber & Tire', icon: 'tabler:circle-dot' },
      { text: 'Textile & Non-woven', icon: 'tabler:shirt' },
      { text: 'Meat & Poultry', icon: 'tabler:meat-off' },
      { text: 'Plastic Cutting', icon: 'tabler:box' },
      {
        text: 'Metalworking',
        href: buildCategoryHref('shear'),
        icon: 'tabler:tools',
      },
      { text: 'Leather Cutting', icon: 'tabler:shoe' },
      { text: 'Divider Machine Blade', icon: 'tabler:scissors' },
      { text: 'Carton Cutting', icon: 'tabler:cube' },
      { text: 'Cardboard', icon: 'tabler:layout-grid' },
      { text: 'Lithium Electrode', icon: 'tabler:battery' },
    ],
    viewAll: { text: 'All Industries', href: getPermalink('/industries') },
  },
];
