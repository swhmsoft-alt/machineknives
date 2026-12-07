/**
 * Stage 14 — group Kaipu product records into the two axes and de-duplicate
 * inside each axis bucket.
 *
 * Scope: data layer only. No page, route or content file is created.
 * Supplier identity / source URLs stay in `backend_routing` and are never
 * copied into a publishable field.
 *
 * Output: src/data/supplier-aggregation/mappings/axis-groups.json
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyShape } from './lib/taxonomy.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const OUT = resolve(DATA_DIR, 'mappings/axis-groups.json');

const SHAPE_AXIS = {
  'Circular Blades and Knives': { nav_label: 'Circular Blades', slug: 'circular' },
  'Straight Blades and Flat Knives': { nav_label: 'Straight Blades', slug: 'straight' },
  'Pointed Tip Blades': { nav_label: 'Pointed Tip', slug: 'pointed-tip' },
  'Razor Blades': { nav_label: 'Industrial Razor Blades', slug: 'razor' },
  'Saw Knives and Saw Blades': { nav_label: 'Saw Blades', slug: 'saw' },
  'Toothed Blades and Serrated Blades': { nav_label: 'Toothed & Serrated', slug: 'serrated' },
  'Carbide Knives': { nav_label: 'Carbide Knives', slug: 'carbide' },
  'Granulator Blades': { nav_label: 'Granulator Blades', slug: 'granulator' },
};

const INDUSTRY_AXIS = {
  'Packaging Blades': { nav_label: 'Packaging', slug: 'packaging' },
  'Paper Cutting Blades': { nav_label: 'Paper Cutting', slug: 'paper-cutting' },
  'Food Processing Blades': { nav_label: 'Food Processing', slug: 'food-processing' },
  'Rubber and Tire Blades': { nav_label: 'Rubber & Tire', slug: 'rubber-tire' },
  'Textile Blades and Non-woven Cutting Knives': { nav_label: 'Textile & Non-woven', slug: 'textile-nonwoven' },
  'Meat and Poultry Processing Blades': { nav_label: 'Meat & Poultry', slug: 'meat-poultry' },
  'Plastic Cutting Blades': { nav_label: 'Plastic Cutting', slug: 'plastic-cutting' },
  'Metal Shear Knives, Metalworking Blades': { nav_label: 'Metalworking', slug: 'metalworking' },
  'Leather Cutting Knives and Blades': { nav_label: 'Leather Cutting', slug: 'leather-cutting' },
  'Divide Machine Blade': { nav_label: 'Divider Machine Blade', slug: 'divider-machine' },
  'Machine Blade for Cutting Carton': { nav_label: 'Carton Cutting', slug: 'carton-cutting' },
  'Cardboard Cutting Blades': { nav_label: 'Cardboard', slug: 'cardboard' },
  'Split Cutting Blade for Lithium Electrode Slice': { nav_label: 'Lithium Electrode', slug: 'lithium-electrode' },
  'Wood and Garden Processing Blades': { nav_label: 'Wood & Garden', slug: 'wood-garden' },
};

/** Kaipu's six supplier categories -> industry axis entries. */
const KAIPU_CATEGORY_TO_INDUSTRY = {
  'Rubber, Plastic And Chemical Processing And Recycling Blades': [
    'Rubber and Tire Blades',
    'Plastic Cutting Blades',
  ],
  'Paper And Paper Processing Industry Blades': ['Paper Cutting Blades'],
  'Metal Processing Industry Blades': ['Metal Shear Knives, Metalworking Blades'],
  'Leather And Fabric Processing Blades': [
    'Leather Cutting Knives and Blades',
    'Textile Blades and Non-woven Cutting Knives',
  ],
  'Garden Wood Processing Blades': ['Wood and Garden Processing Blades'],
  'Food Processing And Packaging Blades': ['Food Processing Blades', 'Packaging Blades'],
};

const STOPWORDS = new Set([
  'blade', 'blades', 'knife', 'knives', 'cutter', 'cutters', 'cutting', 'cut', 'for', 'and', 'the', 'of', 'in',
  'to', 'with', 'industrial', 'industry', 'precision', 'high', 'performance', 'durable', 'reliable', 'effective',
  'long', 'lasting', 'specialized', 'daily', 'home', 'set', 'use', 'used', 'systems', 'system', 'solutions',
  'solution', 'management', 'professional', 'quality', 'best', 'top', 'new', 'custom', 'machine', 'machines',
  'processing', 'process', 'application', 'applications', 'tool', 'tools', 'equipment', 'line', 'lines',
]);

function readJson(rel, fallback) {
  const path = resolve(DATA_DIR, rel);
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, 'utf8'));
}

const kaipu = readJson('raw/kaipu-products.json', { products: [] }).products || [];
const henglida = readJson('raw/henglida-products.json', { products: [] }).products || [];
const provenance = readJson('reports/category-provenance.json', {});
const provById = new Map((provenance.kaipu_products || []).map((p) => [p.source_record_id, p]));

const tokenize = (name) =>
  String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));

const jaccard = (a, b) => {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter += 1;
  return inter / (a.size + b.size - inter);
};

const SIMILARITY_THRESHOLD = 0.55;

function bucketize(records, axisOf) {
  const buckets = new Map();
  for (const record of records) {
    for (const key of axisOf(record)) {
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(record);
    }
  }
  return buckets;
}

function dedupeBucket(records) {
  const groups = [];
  for (const record of records) {
    const tokens = new Set(tokenize(record.source_product_name));
    const model = String(record.source_model_number || '').trim().toLowerCase();
    const hit = groups.find((g) => {
      if (model && g.models.has(model)) return true;
      return jaccard(tokens, g.tokens) >= SIMILARITY_THRESHOLD;
    });
    if (hit) {
      hit.members.push(record);
      if (model) hit.models.add(model);
      for (const t of tokens) hit.tokens.add(t);
    } else {
      groups.push({ tokens, models: new Set(model ? [model] : []), members: [record] });
    }
  }
  return groups;
}

const industryOf = (record) => KAIPU_CATEGORY_TO_INDUSTRY[record.source_category] || [];
const shapeOf = (record) => {
  const classified = classifyShape(record);
  const out = [];
  if (classified.primary_shape) out.push(classified.primary_shape);
  for (const extra of classified.secondary_shapes || []) out.push(extra);
  if (/granulator/i.test(`${record.source_product_name} ${record.source_category}`)) out.push('Granulator Blades');
  return [...new Set(out)];
};

const hasSpecs = (r) =>
  Boolean(r.source_material || r.source_dimensions || r.source_thickness || r.source_hardness || r.source_outer_diameter);

function buildAxis(buckets, table, axisName) {
  const entries = [];
  for (const [canonical, records] of [...buckets.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const meta = table[canonical] || { nav_label: canonical, slug: null };
    const groups = dedupeBucket(records);
    entries.push({
      axis: axisName,
      canonical,
      nav_label: meta.nav_label,
      slug: meta.slug,
      record_count: records.length,
      group_count: groups.length,
      items: groups.map((g, i) => {
        const rep = [...g.members].sort((a, b) => Number(hasSpecs(b)) - Number(hasSpecs(a)))[0];
        return {
          group_id: `${meta.slug || canonical}-${String(i + 1).padStart(2, '0')}`,
          representative_name: rep.source_product_name,
          member_count: g.members.length,
          has_technical_specs: g.members.some(hasSpecs),
          evidence_source: axisName === 'shape' ? 'keyword' : 'supplier_category',
          review_required: true,
          backend_routing: {
            frontend_visible: false,
            supplier_id: rep.source_supplier,
            source_record_ids: g.members.map((m) => `${m.source_supplier}:${m.source_product_id}`),
            source_urls: g.members.map((m) => m.source_product_url),
            provenance: g.members.map(
              (m) => (provById.get(`${m.source_supplier}:${m.source_product_id}`) || {}).provenance || 'unknown',
            ),
          },
        };
      }),
    });
  }
  return entries;
}

const shapeEntries = buildAxis(bucketize(kaipu, shapeOf), SHAPE_AXIS, 'shape');
const industryEntries = buildAxis(bucketize(kaipu, industryOf), INDUSTRY_AXIS, 'industry');

const henglidaAxis = henglida.map((r) => ({
  source_record_id: `${r.source_supplier}:${r.source_product_id}`,
  supplier_category: r.source_category,
  axis: SHAPE_AXIS[r.source_category] ? 'shape' : INDUSTRY_AXIS[r.source_category] ? 'industry' : 'unmapped',
  note: 'Category page itself is the record — no product-level data.',
}));

const idsOf = (entries) =>
  new Set(entries.flatMap((e) => e.items.flatMap((i) => i.backend_routing.source_record_ids)));
const assignedShape = idsOf(shapeEntries);
const assignedIndustry = idsOf(industryEntries);
const allIds = kaipu.map((r) => `${r.source_supplier}:${r.source_product_id}`);

const summary = {
  kaipu_records: kaipu.length,
  henglida_category_records: henglida.length,
  shape_axis: {
    entries_with_records: shapeEntries.length,
    groups: shapeEntries.reduce((n, e) => n + e.group_count, 0),
    records_covered: assignedShape.size,
    records_without_shape_evidence: allIds.filter((id) => !assignedShape.has(id)).length,
  },
  industry_axis: {
    entries_with_records: industryEntries.length,
    groups: industryEntries.reduce((n, e) => n + e.group_count, 0),
    records_covered: assignedIndustry.size,
    records_without_industry: allIds.filter((id) => !assignedIndustry.has(id)).length,
  },
  empty_axis_entries: {
    shape: Object.keys(SHAPE_AXIS).filter((k) => !shapeEntries.some((e) => e.canonical === k)),
    industry: Object.keys(INDUSTRY_AXIS).filter((k) => !industryEntries.some((e) => e.canonical === k)),
  },
  similarity_threshold: SIMILARITY_THRESHOLD,
  note: 'Grouping + de-duplication only. No page, route or content file created. All items require human review.',
};

writeFileSync(
  OUT,
  `${JSON.stringify(
    {
      generated_at: new Date().toISOString(),
      summary,
      shape_axis: shapeEntries,
      industry_axis: industryEntries,
      henglida_category_records: henglidaAxis,
    },
    null,
    2,
  )}\n`,
  'utf8',
);

console.log(
  `axis-groups: kaipu=${summary.kaipu_records} shape_groups=${summary.shape_axis.groups} industry_groups=${summary.industry_axis.groups} ` +
    `no_shape=${summary.shape_axis.records_without_shape_evidence} no_industry=${summary.industry_axis.records_without_industry}`,
);
