// src/utils/breadcrumb.ts
// ─────────────────────────────────────────────────────────────────────────────
// Friendly breadcrumb labels for the static route tree.
//
// Most Astro pages do NOT need to do anything special — PageLayout calls
// buildBreadcrumbItems(Astro.url.pathname) and renders <Breadcrumb /> on every
// page automatically. Pages whose last segment is a dynamic value (product
// title, blog post title, subcategory name) build their items manually using
// `buildBreadcrumbItems` plus the resolved last-segment label and pass the
// resulting array into the same <Breadcrumb /> component for rendering.
//
// Adding a new static route: drop the slug into the appropriate lookup table
// below. The helper is the single source of truth for human-readable labels
// across both the visible breadcrumb and the JSON-LD BreadcrumbList emitted
// by ~/layouts/Layout.astro.
// ─────────────────────────────────────────────────────────────────────────────

import { buildCategoryHref, getCategoryMeta, humanizeSlugSegment, type Level1Category } from '~/utils/products';
import { getPermalink } from '~/utils/permalinks';

export interface BreadcrumbItem {
  /** Visible label. */
  text: string;
  /** Link target. Omit (or set to '') for the current (last) item. */
  href?: string;
}

// ─── Static-route label tables ─────────────────────────────────────────────
// Each entry maps a single URL segment to the label shown in the breadcrumb.

const INDUSTRY_LABELS: Record<string, string> = {
  'printing-packaging': 'Printing & Packaging',
  'paper-tissue': 'Paper & Tissue',
  'food-processing': 'Food Processing',
  'plastics-recycling': 'Plastics Recycling',
  converting: 'Converting',
  metalworking: 'Metalworking',
};

const STATIC_PAGE_LABELS: Record<string, string> = {
  products: 'Products',
  industries: 'Industries',
  solutions: 'Solutions',
  services: 'Services',
  about: 'About',
  contact: 'Contact',
  quality: 'Quality & Certifications',
  blog: 'Blog',
  // /blog/topics/ — the standalone topic taxonomy index that lists all
  // 9 blog topics. Resolved here so its breadcrumb reads "Home › Blog ›
  // Topics" rather than the URL-default "Home › Blog › Topics" (which
  // would still happen to read correctly, but only by coincidence).
  topics: 'Topics',
  // /custom/ — the custom blade engineering silo. Kept identical to the
  // navigation label ("Custom Engineering") so the visible breadcrumb, the
  // JSON-LD BreadcrumbList and the menu entry never disagree.
  custom: 'Custom Engineering',
  // /applications/ — the buyer-dimension silo. Kept identical to the
  // navigation label ("Applications") so the visible breadcrumb, the
  // JSON-LD BreadcrumbList and the menu entry never disagree.
  applications: 'Applications',
};

/**
 * Labels for the /custom/<subtopic>/<leaf>/ segments. The silo titles are
 * long engineering headlines, so the breadcrumb uses the short label from the
 * data file rather than a humanized slug (which would read "D2 Vs Dc53 Vs M2").
 */
const CUSTOM_CLUSTER_LABELS: Record<string, string> = {
  'reverse-engineering': 'Reverse Engineering',
  'print-to-part': 'Print to Part',
  'materials-metallurgy': 'Materials & Metallurgy',
  'precision-coatings': 'Precision & Coatings',
  'blade-geometries': 'Geometry & Structure',
  'worn-sample-measurement': 'Worn Sample Measurement',
  'oem-replacement-knives': 'OEM Replacement Blades',
  'dfm-tolerance-optimization': 'DFM & Tolerance Optimization',
  'prototype-to-production': 'Prototype to Production',
  'd2-vs-dc53-vs-m2': 'D2 vs DC53 vs M2',
  'tungsten-carbide-blades': 'Tungsten Carbide Blades',
  'cryogenic-heat-treatment': 'Cryogenic Heat Treatment',
  'ptfe-non-stick-blades': 'PTFE & DLC Coatings',
  'mirror-finish-burr-free': 'Mirror Finish, Zero Burr',
  'serrated-toothed-knives': 'Serrated & Perforated Geometry',
  'heavy-duty-granulator-rotors': 'Granulator Rotors',
};

/**
 * Labels for the /applications/<line>/ and /applications/<line>/<solution>/
 * segments. The line titles are long engineering headlines, so the breadcrumb
 * uses the short label from the data file rather than a humanized slug (which
 * would read "Plastics Granulating And Shredding").
 */
const APPLICATION_LABELS: Record<string, string> = {
  'plastics-granulating-and-shredding': 'Plastics Granulating & Shredding',
  'glass-filled-nylon-rotor-knives': 'Glass-Filled Nylon Rotor Knives',
  'printing-and-packaging-converting': 'Printing & Packaging Converting',
  'film-and-foil-slitter-knives': 'Film & Foil Slitter Knives',
  'paper-and-tissue-converting': 'Paper & Tissue Converting',
  'tissue-bed-knife-micro-hone': 'Tissue Bed Knives',
  'food-processing-and-hygienic': 'Food Processing & Hygienic',
  'stainless-serrated-blades-wet-duty': 'Stainless Serrated Blades',
  'metalworking-plate-shearing': 'Metalworking Plate Shearing',
  'plate-shear-blades-guillotine-swing-beam': 'Plate Shear Blades',
  'converting-trim-and-score': 'Converting Trim & Score',
  'trim-and-score-blades-pouch-lines': 'Trim & Score Blades',
};

const HOME_LABEL = 'Home';

/** Normalise a pathname so the helpers below can split it reliably. */
function normalize(pathname: string): string[] {
  return pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Resolve a single URL segment to its human-readable label. Returns undefined
 * when the segment is unknown so the caller can fall back to humanizing.
 */
function resolveSegmentLabel(segment: string, parentSegments: readonly string[]): string | undefined {
  // Industry leaf — only when parent is /industries/.
  if (parentSegments[0] === 'industries' && parentSegments.length === 1) {
    return INDUSTRY_LABELS[segment];
  }
  // Custom cluster segment (/custom/<subtopic>/ or /custom/<subtopic>/<leaf>/).
  if (parentSegments[0] === 'custom' && parentSegments.length >= 1 && parentSegments.length <= 2) {
    return CUSTOM_CLUSTER_LABELS[segment];
  }
  // Application cluster segment (/applications/<line>/ or /applications/<line>/<solution>/).
  if (parentSegments[0] === 'applications' && parentSegments.length >= 1 && parentSegments.length <= 2) {
    return APPLICATION_LABELS[segment];
  }
  // Static page label — only when at the top level (length 0 → length 1).
  if (parentSegments.length === 0) {
    return STATIC_PAGE_LABELS[segment];
  }
  return undefined;
}

/**
 * Build the visible breadcrumb trail for the given pathname.
 *
 * Returns the full chain from Home through the second-to-last segment. The
 * caller is expected to push the current-page item on the end, so deep pages
 * with dynamic last-segment titles (products, blog posts) can keep full
 * control over the final label without duplicating segment-resolution logic.
 *
 * Returns an empty array for the home page itself (no breadcrumb on `/`).
 */
export function buildBreadcrumbItems(pathname: string): BreadcrumbItem[] {
  const segments = normalize(pathname);
  if (segments.length === 0) return [];

  const items: BreadcrumbItem[] = [{ text: HOME_LABEL, href: '/' }];

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const parentSegments = segments.slice(0, i);
    const label = resolveSegmentLabel(seg, parentSegments) ?? humanizeSlugSegment(seg);
    const href = '/' + [...parentSegments, seg].join('/') + '/';
    items.push({ text: label, href });
  }

  return items;
}

/**
 * Build a breadcrumb chain for a product category page (level-1 or deeper
 * subcategory). The chain always starts at Home → Products, then walks the
 * L1 category and any subcategory segments with their friendly labels.
 */
export function buildProductCategoryBreadcrumb(
  level1: Level1Category,
  subcategories: readonly string[] = []
): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [
    { text: HOME_LABEL, href: '/' },
    { text: 'Products', href: getPermalink('/products') },
  ];
  const meta = getCategoryMeta(level1);
  items.push({ text: meta.title, href: buildCategoryHref(level1) });
  subcategories.forEach((seg, idx) => {
    items.push({
      text: humanizeSlugSegment(seg),
      href: buildCategoryHref(level1, subcategories.slice(0, idx + 1)),
    });
  });
  return items;
}

/**
 * Build a breadcrumb chain for a product detail page. Walks L1 category +
 * subcategories and appends the product's own title as the current-page item.
 */
export function buildProductDetailBreadcrumb(
  level1: Level1Category,
  subcategories: readonly string[],
  productTitle: string
): BreadcrumbItem[] {
  const items = buildProductCategoryBreadcrumb(level1, subcategories);
  items.push({ text: productTitle });
  return items;
}

/**
 * Build a breadcrumb chain for a blog post. Omit the category params when
 * the post has no category — the breadcrumb collapses Home → Blog → Title.
 */
export function buildBlogPostBreadcrumb(
  postTitle: string,
  categoryTitle?: string,
  categorySlug?: string
): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [
    { text: HOME_LABEL, href: '/' },
    { text: 'Blog', href: getPermalink('/blog') },
  ];
  if (categoryTitle && categorySlug) {
    items.push({ text: categoryTitle, href: getPermalink(categorySlug, 'category') });
  }
  items.push({ text: postTitle });
  return items;
}
