// src/data/_axis-type-list.ts
// ─────────────────────────────────────────────────────────────────────────────
// One merged blade-type list per axis (industry / shape) page.
//
// Why this layer exists
//   The axis pages used to render three parallel type lists side by side:
//     1. axisEntry.items             — curated generic type names
//     2. supplierCatalogue.typeLabels — types taken from the production records
//     3. supplyNote.typesOnRecord    — raw type words lifted from the records
//   The same blade therefore appeared two or three times on one page, and
//   none of the three lists was clickable. A buyer landing on an industry
//   page reads exactly this list, so it now renders as ONE list.
//
// Rules
//   • Production-record types (typeLabels) lead the list and carry the record
//     count. They are the authoritative surface form of a type.
//   • Curated items and raw record terms are appended only when they are not
//     already covered by a production-record type (see isSameType()).
//   • A type links to its product page only when such a page really exists:
//     either the page is owned by this axis, or the type is also produced for
//     this axis and the canonical page lives under the owning industry.
//     No link is ever invented.
//   • Types without a product page stay plain text.
// ─────────────────────────────────────────────────────────────────────────────

import type { AxisEntry } from './_axis-catalog';
import type { SupplierCataloguePage } from './_supplier-catalogue';
import type { AxisSupplyNote } from './_axis-supply-notes';
import { GEOMETRY_NAME, type SupplierProduct } from './_supplier-products';

/** Where a type in the merged list came from. */
export type AxisTypeSource = 'catalogue' | 'item' | 'record';

export interface AxisTypeEntry {
  /** Visible type name. */
  label: string;
  /** Number of production records behind the type — null when unknown. */
  recordCount: number | null;
  /** Canonical product page for the type — null when the type has no page. */
  href: string | null;
  /** Human-readable geometry name of the blade — null when unknown. */
  geometryName: string | null;
  /** Industry that owns the canonical page, when it is not this axis. */
  ownerIndustryLabel: string | null;
  /** Which source contributed the type. */
  source: AxisTypeSource;
}

/** Words that carry no discriminating meaning when comparing type names. */
const STOP_WORDS = new Set(['and', 'for', 'of', 'in', 'the', 'with', 'a', 'to']);

/** Blade synonyms folded into one token so "knife" and "blade" match. */
const SYNONYMS: Record<string, string> = {
  knives: 'blade',
  knife: 'blade',
  blades: 'blade',
  saws: 'saw',
};

/** Normalised token set of a type name. */
function tokenize(label: string): string[] {
  return label
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((token) => SYNONYMS[token] ?? token)
    .filter((token) => !STOP_WORDS.has(token))
    .map((token) => stem(token));
}

/**
 * Very light stemmer — enough to make surface variants of the same type
 * comparable ("woodworking" / "woodwork", "slicing" / "slic").
 */
function stem(token: string): string {
  if (token.length > 5 && token.endsWith('ing')) return token.slice(0, -3);
  if (token.length > 4 && token.endsWith('ed')) return token.slice(0, -2);
  if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1);
  return token;
}

/** Stable key used for exact-match comparison. */
function typeKey(label: string): string {
  return tokenize(label).sort().join(' ');
}

/**
 * True when a generic type name does not add a type of its own on top of an
 * authoritative type name.
 *
 * Two directions are treated as "the same type":
 *   • the generic name is broader — "Punching and piercing blades" against
 *     "Punching Blades" (the authoritative name is a subset of the generic one);
 *   • the generic name is narrower — "rewinder blades" against
 *     "Rewinder Paper Blades" (the generic name is a subset of the
 *     authoritative one).
 *
 * "Paper Packaging Blades" is NOT covered by "Paper Blades" — "packaging" is a
 * discriminating token and both types keep their own entry.
 */
function isCoveredBy(generic: string, authoritative: string): boolean {
  const a = new Set(tokenize(generic));
  const b = new Set(tokenize(authoritative));
  if (a.size === 0 || b.size === 0) return false;
  if (typeKey(generic) === typeKey(authoritative)) return true;

  // Broader generic name.
  for (const token of b) {
    if (!a.has(token)) return false;
  }
  return true;
}

/**
 * True when the generic name is narrower than the authoritative one — it only
 * repeats part of it.
 */
function isNarrowerThan(generic: string, authoritative: string): boolean {
  const a = new Set(tokenize(generic));
  const b = new Set(tokenize(authoritative));
  if (a.size === 0 || b.size === 0) return false;
  if (typeKey(generic) === typeKey(authoritative)) return false;

  for (const token of a) {
    if (!b.has(token)) return false;
  }
  return true;
}

/**
 * Sibling names that are near-identical without being a superset of each
 * other — "Edge trimming knives" against "Edge Trimming Paper Blades".
 */
function isNearDuplicate(left: string, right: string): boolean {
  const a = new Set(tokenize(left));
  const b = new Set(tokenize(right));
  if (a.size === 0 || b.size === 0) return false;
  const shared = [...a].filter((token) => b.has(token)).length;
  const union = new Set([...a, ...b]).size;
  return union > 0 && shared / union >= 0.75;
}

/**
 * Display form of a raw record term.
 *
 * The record terms are lifted verbatim from supplier records and are often
 * lower case ("food slicing blades"). In the merged list they read as broken
 * entries, so the first letter is capitalised — the wording itself stays
 * exactly as the record has it.
 */
function displayLabel(label: string): string {
  const trimmed = label.trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/** Canonical product page for a type, when one exists for this axis. */
function findTypeProduct(
  label: string,
  axisSlug: string,
  supplierProducts: ReadonlyArray<SupplierProduct>
): SupplierProduct | undefined {
  const key = typeKey(label);
  return supplierProducts.find((product) => {
    if (typeKey(product.title) !== key) return false;
    if (product.industry === axisSlug) return true;
    return product.alsoOn.some((entry) => entry.axis === axisSlug);
  });
}

/** Build one merged entry from a production-record type. */
function catalogueEntry(
  type: { label: string; recordCount: number },
  axisSlug: string,
  supplierProducts: ReadonlyArray<SupplierProduct>
): AxisTypeEntry {
  const product = findTypeProduct(type.label, axisSlug, supplierProducts);
  return {
    label: type.label,
    recordCount: type.recordCount,
    href: product ? product.href : null,
    geometryName: product ? GEOMETRY_NAME[product.geometry] : null,
    ownerIndustryLabel: product && product.industry !== axisSlug ? product.industryLabel : null,
    source: 'catalogue',
  };
}

/**
 * Build the single merged type list for one axis page.
 */
export function buildAxisTypeList(options: {
  axisSlug: string;
  axis: AxisEntry;
  catalogue?: SupplierCataloguePage;
  supplyNote?: AxisSupplyNote;
  supplierProducts: ReadonlyArray<SupplierProduct>;
}): AxisTypeEntry[] {
  const { axisSlug, axis, catalogue, supplyNote, supplierProducts } = options;

  const merged: AxisTypeEntry[] = [];
  const covered: string[] = [];

  // 1. Production-record types — the authoritative list.
  for (const type of catalogue?.typeLabels ?? []) {
    merged.push(catalogueEntry(type, axisSlug, supplierProducts));
    covered.push(type.label);
  }

  // 2. Product pages owned by this axis that the catalogue does not name —
  //    they must stay reachable from the axis page.
  for (const product of supplierProducts) {
    if (product.industry !== axisSlug) continue;
    if (covered.some((label) => typeKey(label) === typeKey(product.title))) continue;
    merged.push({
      label: product.title,
      recordCount: product.recordCount,
      href: product.href,
      geometryName: GEOMETRY_NAME[product.geometry],
      ownerIndustryLabel: null,
      source: 'catalogue',
    });
    covered.push(product.title);
  }

  // 2b. Types also produced for this axis whose canonical page lives under
  //     the owning industry. They are listed once, linked to that page.
  for (const product of supplierProducts) {
    if (product.industry === axisSlug) continue;
    const alsoOn = product.alsoOn.find((entry) => entry.axis === axisSlug);
    if (!alsoOn) continue;
    if (covered.some((label) => typeKey(label) === typeKey(product.title))) continue;
    merged.push({
      label: product.title,
      recordCount: alsoOn.recordCount,
      href: product.href,
      geometryName: GEOMETRY_NAME[product.geometry],
      ownerIndustryLabel: product.industryLabel,
      source: 'catalogue',
    });
    covered.push(product.title);
  }

  // 3. Curated generic types and raw record terms — appended only when they
  //    add a type the production records do not already cover.
  const generics: { label: string; source: AxisTypeSource }[] = [
    ...axis.items.map((label) => ({ label, source: 'item' as const })),
    ...(supplyNote?.typesOnRecord ?? []).map((label) => ({ label, source: 'record' as const })),
  ];

  for (const generic of generics) {
    const alreadyCovered = covered.some(
      (authoritative) =>
        isCoveredBy(generic.label, authoritative) ||
        isNarrowerThan(generic.label, authoritative) ||
        isNearDuplicate(generic.label, authoritative),
    );
    if (alreadyCovered) continue;

    merged.push({
      label: displayLabel(generic.label),
      recordCount: null,
      href: null,
      geometryName: null,
      ownerIndustryLabel: null,
      source: generic.source,
    });
    covered.push(generic.label);
  }

  return merged;
}

/** One-line summary shown above the merged list. */
export function buildAxisTypeListSummary(options: {
  list: AxisTypeEntry[];
  catalogue?: SupplierCataloguePage;
}): string {
  const { list, catalogue } = options;
  const linkable = list.filter((entry) => entry.href).length;
  const recordCount = catalogue?.recordCount ?? 0;
  const catalogueTypes = catalogue?.typeCount ?? 0;

  const parts: string[] = [];
  parts.push(
    `${list.length} blade type${list.length === 1 ? '' : 's'} ${list.length === 1 ? 'is' : 'are'} available for this category.`
  );
  if (catalogueTypes > 0) {
    parts.push(
      `${catalogueTypes} of them ${catalogueTypes === 1 ? 'is' : 'are'} in production, drawn from the ${recordCount} production record${recordCount === 1 ? '' : 's'} we hold for this category.`
    );
  }
  if (linkable > 0) {
    parts.push(
      `${linkable} ${linkable === 1 ? 'has' : 'have'} a production page with the blade geometry drawn as a technical blueprint — open it to send a drawing or a worn sample for a quote.`
    );
  }

  return parts.join(' ');
}
