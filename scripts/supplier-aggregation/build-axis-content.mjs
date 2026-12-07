/**
 * Stage 15 — build publishable, data-derived content for the axis category pages.
 *
 * Every value written here comes from a scraped record. Nothing is invented:
 *   - `types`  : supplier product names with marketing wording removed
 *   - `specs`  : specification field values that actually exist on the records
 *   - counts   : how many records / de-duplicated groups back the page
 *
 * Supplier identity, source URLs and source images are never written.
 * Records that are not blades are dropped.
 *
 * Output: src/data/_axis-content.json
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const OUT = resolve(HERE, '../../src/data/_axis-content.json');

const readJson = (rel, fallback) => {
  const path = resolve(DATA_DIR, rel);
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback;
};

/** Canonical axis name -> page slug. Mirrors src/data/_axis-catalog.ts. */
const SLUG_BY_CANONICAL = {
  'Circular Blades and Knives': 'circular',
  'Straight Blades and Flat Knives': 'straight',
  'Pointed Tip Blades': 'pointed-tip',
  'Razor Blades': 'razor',
  'Saw Knives and Saw Blades': 'saw',
  'Toothed Blades and Serrated Blades': 'serrated',
  'Carbide Knives': 'carbide',
  'Granulator Blades': 'granulator',
  'Packaging Blades': 'packaging',
  'Paper Cutting Blades': 'paper-cutting',
  'Food Processing Blades': 'food-processing',
  'Rubber and Tire Blades': 'rubber-tire',
  'Textile Blades and Non-woven Cutting Knives': 'textile-nonwoven',
  'Meat and Poultry Processing Blades': 'meat-poultry',
  'Plastic Cutting Blades': 'plastic-cutting',
  'Metal Shear Knives, Metalworking Blades': 'metalworking',
  'Leather Cutting Knives and Blades': 'leather-cutting',
  'Divide Machine Blade': 'divider-machine',
  'Machine Blade for Cutting Carton': 'carton-cutting',
  'Cardboard Cutting Blades': 'cardboard',
  'Split Cutting Blade for Lithium Electrode Slice': 'lithium-electrode',
  'Wood and Garden Processing Blades': 'wood-garden',
};

const MARKETING = new Set([
  'reliable', 'high', 'quality', 'performance', 'durable', 'precision', 'advanced', 'professional', 'efficient',
  'effective', 'long', 'lasting', 'specialized', 'safe', 'sturdy', 'sharp', 'premium', 'best', 'top', 'new',
  'industrial', 'industry', 'custom', 'solutions', 'solution', 'tools', 'tool', 'designed', 'suitable', 'use',
  'used', 'for', 'and', 'the', 'of', 'in', 'to', 'with', 'daily', 'home', 'set', 'systems', 'system',
  'management', 'applications', 'application', 'processes', 'process', 'processing', 'handling', 'material',
  'materials', 'accurate', 'accuracy', 'needs', 'need', 'demands', 'demand', 'every', 'all', 'any', 'your',
  'our', 'we', 'you', 'that', 'this', 'from', 'into', 'more', 'most', 'very', 'can', 'will', 'are', 'is',
]);

const NON_BLADE = /wheel|gasket|pump|piston|seal|bearing|spring|gear|valve|filter|roller\b(?!.*blade)/i;
const BLADE_WORD = /blade|knife|knives|cutter|saw|slitter|shear|scissor/i;

const SPEC_FIELDS = [
  ['material', 'source_material'],
  ['dimensions', 'source_dimensions'],
  ['thickness', 'source_thickness'],
  ['outer_diameter', 'source_outer_diameter'],
  ['inner_diameter', 'source_inner_diameter'],
  ['hardness', 'source_hardness'],
  ['moq', 'source_moq'],
  ['application', 'source_application'],
];

const cleanName = (raw) => {
  const tokens = String(raw || '')
    .replace(/[^A-Za-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !MARKETING.has(t.toLowerCase()));
  if (tokens.length === 0) return null;
  const cleaned = tokens
    .map((t) => (t.length > 3 ? t[0].toUpperCase() + t.slice(1).toLowerCase() : t.toLowerCase()))
    .join(' ');
  return BLADE_WORD.test(cleaned) ? cleaned : null;
};

const kaipu = readJson('raw/kaipu-products.json', { products: [] }).products || [];
const henglida = readJson('raw/henglida-products.json', { products: [] }).products || [];
const groups = readJson('mappings/axis-groups.json', { shape_axis: [], industry_axis: [] });

const kaipuById = new Map(kaipu.map((r) => [`${r.source_supplier}:${r.source_product_id}`, r]));
const henglidaByCategory = new Map(henglida.map((r) => [r.source_category, r]));

const pages = new Map();

function ensurePage(slug, canonical, axis) {
  if (!pages.has(slug)) {
    pages.set(slug, { slug, canonical, axis, record_ids: new Set(), group_count: 0, types: new Set(), specs: {} });
  }
  return pages.get(slug);
}

for (const axis of ['shape', 'industry']) {
  for (const entry of groups[`${axis}_axis`] || []) {
    const slug = SLUG_BY_CANONICAL[entry.canonical];
    if (!slug) continue;
    const page = ensurePage(slug, entry.canonical, axis);
    page.group_count += entry.group_count;
    for (const item of entry.items) {
      for (const id of item.backend_routing.source_record_ids) page.record_ids.add(id);
    }
  }
}

for (const record of henglida) {
  const slug = SLUG_BY_CANONICAL[record.source_category];
  if (!slug) continue;
  const page = ensurePage(slug, record.source_category, 'henglida-category');
  page.record_ids.add(`${record.source_supplier}:${record.source_product_id}`);
  page.group_count += 1;
}

const out = {};
for (const [slug, page] of pages) {
  const types = new Set();
  const specs = {};
  let recordCount = 0;

  for (const id of page.record_ids) {
    const record = kaipuById.get(id) || henglidaByCategory.get(id.split(':')[1]) || null;
    const heng = henglida.find((h) => `${h.source_supplier}:${h.source_product_id}` === id) || null;
    const src = record || heng;
    if (!src) continue;
    recordCount += 1;

    const name = cleanName(src.source_product_name || src.source_category);
    if (name && !NON_BLADE.test(src.source_product_name || '')) types.add(name);

    for (const [label, field] of SPEC_FIELDS) {
      const value = src[field];
      if (!value) continue;
      if (!specs[label]) specs[label] = new Set();
      specs[label].add(String(value).trim());
    }
  }

  out[slug] = {
    slug,
    axis: page.axis,
    canonical: page.canonical,
    record_count: recordCount,
    group_count: page.group_count,
    types: [...types].sort().slice(0, 24),
    specs: Object.fromEntries(Object.entries(specs).map(([k, v]) => [k, [...v].slice(0, 8)])),
    has_specs: Object.keys(specs).length > 0,
    note: 'Derived from scraped supplier records. Names are cleaned of marketing wording; specification values are quoted from the records.',
  };
}

writeFileSync(OUT, `${JSON.stringify({ generated_at: new Date().toISOString(), pages: out }, null, 2)}\n`, 'utf8');

const summary = Object.values(out)
  .map((p) => `${p.slug}:${p.types.length}t/${p.record_count}r${p.has_specs ? '/specs' : ''}`)
  .join(' ');
console.log(`axis-content pages=${Object.keys(out).length}\n${summary}`);
