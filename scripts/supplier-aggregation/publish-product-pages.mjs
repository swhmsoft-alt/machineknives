/**
 * Stage 17 — publish real product detail pages for the blade types we hold
 * production records for.
 *
 * Purpose
 * -------
 * The axis catalogue (stage 16) publishes *which* blade types exist per
 * industry. That answers "can you make this?" but it is a list, not a page:
 * no URL of its own, no specification, no drawing, nothing for a buyer or an
 * AI crawler to quote. This stage turns every type into a real, indexable
 * product page.
 *
 * URL shape
 * ---------
 *   /products/<industry>/<type-slug>/
 *
 * The industry comes first so that every product page sits under its hub and
 * the hub -> product -> related-product link chain is unbroken. The slug is
 * derived from the type label, never hand-written, so it cannot drift.
 *
 * Hard rules honoured here
 * ------------------------
 *   • Every published field is traceable to a source record or to an
 *     observation made on the original product photograph. Nothing is
 *     invented. Where the records carry no specification, the page says so
 *     and quotes the drawing / sample route instead.
 *   • Supplier identity, brand, model number, MOQ, source URL and the source
 *     photograph itself are NEVER written to the front-end output.
 *   • The geometry of each type comes from `mappings/type-geometry.json`,
 *     which records what was seen on the original photograph. It is an
 *     observation, not a catalogue specification.
 *   • Types that appear on two industry pages are published ONCE, under the
 *     industry that holds the most records for them. The second industry page
 *     links to the canonical product page instead of duplicating it, so no
 *     two URLs ever carry the same product.
 *
 * Output: src/data/_supplier-products.json
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import prettier from 'prettier';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const OUT = resolve(HERE, '../../src/data/_supplier-products.json');

const readJson = (rel, fallback) => {
  const path = resolve(DATA_DIR, rel);
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback;
};

const typeRecords = readJson('reports/type-records.json', { pages: {} });
const geometryMap = readJson('mappings/type-geometry.json', { types: {}, geometry_classes: {} });

/** Slugify a type label into a URL segment. */
function slugify(label) {
  return String(label)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * A blade type is one product even when it appears on several industry pages.
 *
 * The type *key* the catalogue uses is per-axis ("packag|blade" on one axis,
 * "food-packag|blade" on another), so the product identity is the published
 * label, not the key. Grouping by label is what stops one product from
 * getting two URLs.
 */
const byTypeKey = new Map();
for (const [axisSlug, page] of Object.entries(typeRecords.pages || {})) {
  for (const type of page.types || []) {
    const id = type.label.toLowerCase();
    const entry = byTypeKey.get(id) || {
      id,
      label: type.label,
      keys: new Map(),
      axes: [],
    };
    entry.keys.set(axisSlug, type.key);
    entry.axes.push({ axis: axisSlug, count: type.recordCount, records: type.records || [] });
    byTypeKey.set(id, entry);
  }
}

/** Axis display metadata, mirrored from the axis catalogue (labels only). */
const AXIS_META = {
  'food-processing': { label: 'Food Processing' },
  'leather-cutting': { label: 'Leather Cutting' },
  metalworking: { label: 'Metalworking' },
  packaging: { label: 'Packaging' },
  'paper-cutting': { label: 'Paper Cutting' },
  'plastic-cutting': { label: 'Plastic Cutting' },
  'rubber-tire': { label: 'Rubber & Tire' },
  'textile-nonwoven': { label: 'Textile & Non-woven' },
  'wood-garden': { label: 'Wood & Garden' },
};

const products = [];
const skipped = [];

for (const entry of byTypeKey.values()) {
  // The owning industry is the one with the most records behind this type.
  entry.axes.sort((a, b) => b.count - a.count || a.axis.localeCompare(b.axis));
  const owner = entry.axes[0];
  const meta = AXIS_META[owner.axis];

  if (!meta) {
    skipped.push({ key: entry.label, reason: `no axis metadata for "${owner.axis}"` });
    continue;
  }

  const geoEntry = geometryMap.types?.[`${owner.axis}|${entry.keys.get(owner.axis)}`];
  if (!geoEntry) {
    skipped.push({
      key: entry.label,
      axis: owner.axis,
      reason: 'no geometry observation on file',
    });
    continue;
  }

  const slug = slugify(entry.label);
  const geometry = geoEntry.geometry;
  const geometryClass = geometryMap.geometry_classes?.[geometry] || null;

  // Every other industry that holds this type links to the canonical page.
  const alsoOn = entry.axes.slice(1).map((a) => ({
    axis: a.axis,
    label: AXIS_META[a.axis]?.label || a.axis,
    recordCount: a.count,
  }));

  products.push({
    slug,
    title: entry.label,
    industry: owner.axis,
    industryLabel: meta.label,
    href: `/products/${owner.axis}/${slug}/`,
    geometry,
    geometryClass,
    geometryObserved: geoEntry.observed,
    recordCount: owner.count,
    alsoOn,
  });
}

products.sort((a, b) => a.industry.localeCompare(b.industry) || a.title.localeCompare(b.title));

/* ── sanity checks: no two pages may share one URL ─────────────────────── */
const slugSeen = new Set();
for (const product of products) {
  const key = `${product.industry}/${product.slug}`;
  if (slugSeen.has(key)) throw new Error(`duplicate product url: ${key}`);
  slugSeen.add(key);
}

const out = {
  generated_at: typeRecords.generated_at || null,
  policy: {
    url_shape: '/products/<industry>/<type-slug>/',
    specification_source:
      'no fixed catalogue specification is published for these types — the pages state that geometry, material, hardness and tolerance are confirmed from the buyer drawing or sample',
    geometry_source:
      'observed on the original supplier product photograph for the representative record; the photograph itself is not published',
    never_published: ['supplier name', 'brand', 'model number', 'MOQ', 'source URL', 'source photograph'],
    duplicate_policy:
      'a type that appears on several industry pages is published once, under the industry holding the most records; the other industry pages link to the canonical product page',
  },
  summary: {
    product_pages: products.length,
    industry_axes: new Set(products.map((p) => p.industry)).size,
    skipped: skipped.length,
  },
  products,
  skipped,
};

const formatted = await prettier.format(JSON.stringify(out), {
  ...(await prettier.resolveConfig(OUT)),
  parser: 'json',
});
writeFileSync(OUT, formatted, 'utf8');

console.log(
  `supplier-products pages=${products.length} axes=${out.summary.industry_axes} skipped=${skipped.length}\n` +
    products.map((p) => `${p.href} [${p.geometry}] ${p.recordCount}r`).join('\n')
);
if (skipped.length) {
  console.log(`skipped:\n${skipped.map((s) => `${s.key}: ${s.reason}`).join('\n')}`);
}
