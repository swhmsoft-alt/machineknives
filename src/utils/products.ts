import type { CollectionEntry } from 'astro:content';

export const LEVEL1_CATEGORIES = ['circular', 'straight', 'serrated', 'shear', 'granulator', 'custom'] as const;
export type Level1Category = (typeof LEVEL1_CATEGORIES)[number];

export interface CategoryMeta {
  /** Plural form used in titles / nav links. */
  title: string;
  /** Singular form used on product detail pages ("More Circular Blades" -> no, singular for label). */
  label: string;
  description: string;
  icon: string;
}

export const CATEGORIES: Record<string, CategoryMeta> = {
  circular: {
    title: 'Circular Blades',
    label: 'Circular Blade',
    description: 'Slitting and cutting circular knives for paper, film, foil and tape.',
    icon: 'tabler:circle',
  },
  straight: {
    title: 'Straight Blades',
    label: 'Straight Blade',
    description: 'Top blades for slitting, sheeting and converting lines.',
    icon: 'tabler:rectangle',
  },
  serrated: {
    title: 'Serrated Blades',
    label: 'Serrated Blade',
    description: 'Toothed blades for tear-strips and perforations.',
    icon: 'tabler:wave-saw-tool',
  },
  shear: {
    title: 'Shear Blades',
    label: 'Shear Blade',
    description: 'Industrial shear blades for guillotine and swing-beam cutting.',
    icon: 'tabler:scissors',
  },
  granulator: {
    title: 'Granulator Knives',
    label: 'Granulator Knife',
    description: 'Rotor and stator knives for plastics granulators.',
    icon: 'tabler:rotate',
  },
  custom: {
    title: 'Custom Blades',
    label: 'Custom Blade',
    description: 'Reverse-engineered from your sample or drawing.',
    icon: 'tabler:tool',
  },
};

/**
 * Look up registered metadata for a level-1 category. Falls back to a
 * generic humanized entry when the slug is not pre-registered (e.g. a
 * future category introduced via a product frontmatter without an
 * accompanying CATEGORIES entry).
 */
export function getCategoryMeta(slug: string): CategoryMeta {
  const meta = CATEGORIES[slug];
  if (meta) return meta;
  const label = humanizeSlugSegment(slug);
  return {
    title: label,
    label,
    description: '',
    icon: 'tabler:package',
  };
}

export function isLevel1Category(value: string): value is Level1Category {
  return (LEVEL1_CATEGORIES as readonly string[]).includes(value);
}

/**
 * Return the set of level-1 category slugs that have at least one
 * non-draft product. Used to filter navigation and index-page listings
 * so that empty categories are not exposed in the front-end.
 */
export function getCategoriesWithProducts(products: ReadonlyArray<CollectionEntry<'product'>>): Set<string> {
  const set = new Set<string>();
  for (const p of products) {
    if (p.data.draft) continue;
    set.add(p.data.category);
  }
  return set;
}

/**
 * Build a category page URL: /products/{level1}[/{sub1}[/{sub2}[/{sub3}]]]/.
 *
 * 'custom' is the one exception: the custom capability has its own top-level
 * route (/custom/), and /products/custom/ is a permanent redirect to it. Every
 * catalogue link that used to point at the custom category now points straight
 * at the canonical page — no redirect hop for the user or the crawler.
 */
export function buildCategoryHref(level1: string, subcategories: readonly string[] = []): string {
  if (level1 === 'custom' && subcategories.length === 0) return '/custom/';
  return ['/products', level1, ...subcategories].join('/') + '/';
}

/** Build a product page URL: /products/{level1}[/{sub1}/...]/[productId]/ */
export function buildProductHref(level1: string, productId: string, subcategories: readonly string[] = []): string {
  return ['/products', level1, ...subcategories, productId].join('/') + '/';
}

/** Convenience wrapper that reads the product's own frontmatter. */
export function buildProductHrefFromEntry(product: CollectionEntry<'product'>): string {
  const subcategories = product.data.subcategories ?? [];
  return buildProductHref(product.data.category, product.id, subcategories);
}

/**
 * Parse a `[...slug]` value into its parts. The first segment is always the
 * level-1 category; the rest are subcategory segments.
 */
export function splitSlug(slug: string | undefined): string[] {
  if (!slug) return [];
  return slug.split('/').filter(Boolean);
}

/**
 * Humanize a slug segment for use as a heading when no metadata is registered
 * for it (i.e. level 2 / level 3 subcategories defined only by products).
 */
export function humanizeSlugSegment(segment: string): string {
  // Special-case: the "industrial-knives" tag is a product category descriptor,
  // not the brand name. Lower-case it so display stays consistent with the
  // brand-stripped brand policy (config.yaml site.name = "Custom Machine Knives").
  if (segment === 'industrial-knives') return 'industrial knives';
  return segment
    .split('-')
    .map((part) => (part.length === 0 ? part : part[0].toUpperCase() + part.slice(1)))
    .join(' ');
}

/**
 * Number of non-draft products in the catalog. Used by the `/products/`
 * overview page for the capacity / stats blocks.
 */
export function getActiveProductCount(products: ReadonlyArray<CollectionEntry<'product'>>): number {
  return products.filter((p) => !p.data.draft).length;
}

/**
 * Aggregate distinct blade materials across all active products, in the
 * order they first appear. Used to build the on-page material matrix.
 */
export function getDistinctMaterials(products: ReadonlyArray<CollectionEntry<'product'>>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of products) {
    if (p.data.draft) continue;
    const m = p.data.bladeMaterial;
    if (!m || seen.has(m)) continue;
    seen.add(m);
    out.push(m);
  }
  return out;
}
