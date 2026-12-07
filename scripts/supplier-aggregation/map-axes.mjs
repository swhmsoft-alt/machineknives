/**
 * Stage 13 (revised) — two-axis product mapping (shape + industry).
 *
 * Axis definitions are copied from the site's own strategy doc
 * (`docs/02-战略定位锁定.md` §1.1) and the product nav data module
 * (`src/data/_product-nav.ts`). The `/industries/*` pages are NOT the product
 * industry axis — they are the knowledge-graph / content layer.
 *
 * Rules:
 *   - a supplier category that matches a canonical axis name maps 1:1
 *   - a supplier category that is broader maps to several axis entries and is
 *     flagged for review; nothing is force-mapped to a single value
 *   - a supplier category with no canonical counterpart stays unmapped
 *   - shape inferred from keywords is evidence only and always needs review
 *   - no page, route or content file is created here
 *
 * Output: src/data/supplier-aggregation/mappings/axis-mapping.json
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyShape } from './lib/taxonomy.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const OUT = resolve(DATA_DIR, 'mappings/axis-mapping.json');

/** Shape axis: canonical name -> nav label + existing route (null = no route yet). */
const SHAPE_AXIS = {
  'Circular Blades and Knives': { nav_label: 'Circular Blades', route: '/products/circular/' },
  'Straight Blades and Flat Knives': { nav_label: 'Straight Blades', route: '/products/straight/' },
  'Pointed Tip Blades': { nav_label: 'Pointed Tip', route: null },
  'Razor Blades': { nav_label: 'Industrial Razor Blades', route: null },
  'Saw Knives and Saw Blades': { nav_label: 'Saw Blades', route: null },
  'Toothed Blades and Serrated Blades': { nav_label: 'Toothed & Serrated', route: '/products/serrated/' },
  'Carbide Knives': { nav_label: 'Carbide Knives', route: null },
  'Granulator Blades': { nav_label: 'Granulator Blades', route: '/products/granulator/' },
  'Custom OEM': { nav_label: 'Custom OEM', route: '/custom/' },
};

/** Industry axis: canonical name -> nav label + existing route. */
const INDUSTRY_AXIS = {
  'Packaging Blades': { nav_label: 'Packaging', route: null },
  'Paper Cutting Blades': { nav_label: 'Paper Cutting', route: null },
  'Food Processing Blades': { nav_label: 'Food Processing', route: null },
  'Rubber and Tire Blades': { nav_label: 'Rubber & Tire', route: null },
  'Textile Blades and Non-woven Cutting Knives': { nav_label: 'Textile & Non-woven', route: null },
  'Meat and Poultry Processing Blades': { nav_label: 'Meat & Poultry', route: null },
  'Plastic Cutting Blades': { nav_label: 'Plastic Cutting', route: null },
  'Metal Shear Knives, Metalworking Blades': { nav_label: 'Metalworking', route: '/products/shear/' },
  'Leather Cutting Knives and Blades': { nav_label: 'Leather Cutting', route: null },
  'Divide Machine Blade': { nav_label: 'Divider Machine Blade', route: null },
  'Machine Blade for Cutting Carton': { nav_label: 'Carton Cutting', route: null },
  'Cardboard Cutting Blades': { nav_label: 'Cardboard', route: null },
  'Split Cutting Blade for Lithium Electrode Slice': { nav_label: 'Lithium Electrode', route: null },
};

/**
 * Supplier categories that are broader than one axis entry.
 * Key = exact supplier category name.
 */
const SUPPLIER_CATEGORY_TO_INDUSTRY = {
  'Rubber, Plastic And Chemical Processing And Recycling Blades': {
    industries: ['Rubber and Tire Blades', 'Plastic Cutting Blades'],
    note: 'Supplier category also covers chemical processing, which has no canonical industry axis entry.',
  },
  'Paper And Paper Processing Industry Blades': { industries: ['Paper Cutting Blades'], note: null },
  'Metal Processing Industry Blades': { industries: ['Metal Shear Knives, Metalworking Blades'], note: null },
  'Leather And Fabric Processing Blades': {
    industries: ['Leather Cutting Knives and Blades', 'Textile Blades and Non-woven Cutting Knives'],
    note: 'Supplier category merges leather and fabric; both axis entries apply.',
  },
  'Garden Wood Processing Blades': {
    industries: [],
    note: 'No canonical industry axis entry covers garden / wood processing. Needs a decision.',
  },
  'Food Processing And Packaging Blades': {
    industries: ['Food Processing Blades', 'Packaging Blades'],
    note: 'Supplier category merges food processing and packaging; both axis entries apply.',
  },
};

function readJson(rel, fallback) {
  const path = resolve(DATA_DIR, rel);
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, 'utf8'));
}

const products = readJson('normalized/products.json', { products: [] }).products || [];
const supplierProducts = readJson('normalized/supplier-products.json', { supplier_products: [] }).supplier_products || [];
const provenance = readJson('reports/category-provenance.json', { kaipu_products: [], henglida_records: [] });

const pickRecords = (file) => file.products || file.records || file.series || [];
const rawRecords = [
  ...pickRecords(readJson('raw/kaipu-products.json', {})),
  ...pickRecords(readJson('raw/henglida-products.json', {})),
];
const rawById = new Map(rawRecords.map((r) => [`${r.source_supplier}:${r.source_product_id}`, r]));
const supplyById = new Map(supplierProducts.map((sp) => [sp.product_id, sp]));
const provenanceByRecord = new Map(
  [...(provenance.kaipu_products || []), ...(provenance.henglida_records || [])].map((p) => [p.source_record_id, p]),
);

function axisEntry(table, canonical, source) {
  const meta = table[canonical];
  return {
    canonical,
    nav_label: meta ? meta.nav_label : null,
    route: meta ? meta.route : null,
    route_status: meta && meta.route ? 'route_exists' : 'no_route_yet',
    source,
  };
}

const mappings = products.map((product) => {
  const supply = supplyById.get(product.product_id) || {};
  const raw = rawById.get(supply.source_record_id) || {};
  const prov = provenanceByRecord.get(supply.source_record_id) || {};
  const supplierCategory = raw.source_category || null;

  // ── industry axis ────────────────────────────────────────────────────────
  let industryEntries = [];
  let industryNote = null;
  let industrySource = 'none';
  if (supplierCategory && INDUSTRY_AXIS[supplierCategory]) {
    industryEntries = [axisEntry(INDUSTRY_AXIS, supplierCategory, 'supplier_category_exact')];
    industrySource = 'supplier_category_exact';
  } else if (supplierCategory && SUPPLIER_CATEGORY_TO_INDUSTRY[supplierCategory]) {
    const rule = SUPPLIER_CATEGORY_TO_INDUSTRY[supplierCategory];
    industryEntries = rule.industries.map((name) => axisEntry(INDUSTRY_AXIS, name, 'supplier_category_broad'));
    industryNote = rule.note;
    industrySource = rule.industries.length > 0 ? 'supplier_category_broad' : 'supplier_category_unmapped';
  }

  // ── shape axis ───────────────────────────────────────────────────────────
  let shapeEntries = [];
  let shapeSource = 'none';
  let shapeEvidence = [];
  if (supplierCategory && SHAPE_AXIS[supplierCategory]) {
    shapeEntries = [axisEntry(SHAPE_AXIS, supplierCategory, 'supplier_category_exact')];
    shapeSource = 'supplier_category_exact';
  } else {
    const classified = classifyShape(raw);
    shapeEvidence = classified.evidence;
    if (classified.primary_shape) {
      shapeEntries = [axisEntry(SHAPE_AXIS, classified.primary_shape, 'keyword')];
      for (const extra of classified.secondary_shapes) {
        shapeEntries.push(axisEntry(SHAPE_AXIS, extra, 'keyword'));
      }
      shapeSource = 'keyword';
    }
    if (/granulator/i.test(`${raw.source_product_name} ${supplierCategory}`)) {
      shapeEntries.push(axisEntry(SHAPE_AXIS, 'Granulator Blades', 'keyword'));
      shapeSource = 'keyword';
    }
  }

  const shapeNeedsReview = shapeSource !== 'supplier_category_exact' || shapeEntries.length !== 1;
  const industryNeedsReview = industrySource !== 'supplier_category_exact' || industryEntries.length !== 1;

  return {
    product_id: product.product_id,
    canonical_name: product.canonical_name,
    record_granularity: supply.record_granularity || null,
    supplier_category: supplierCategory,
    provenance: prov.provenance || 'unknown',
    shape_axis: { entries: shapeEntries, source: shapeSource, evidence: shapeEvidence, needs_review: shapeNeedsReview },
    industry_axis: { entries: industryEntries, source: industrySource, note: industryNote, needs_review: industryNeedsReview },
    has_shape_axis: shapeEntries.length > 0,
    has_industry_axis: industryEntries.length > 0,
    approved: false,
    requires_human_approval: true,
  };
});

const countBy = (list, key) =>
  list.reduce((acc, item) => {
    const k = typeof key === 'function' ? key(item) : item[key];
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});

const shapeDistribution = {};
const industryDistribution = {};
for (const m of mappings) {
  for (const e of m.shape_axis.entries) shapeDistribution[e.canonical] = (shapeDistribution[e.canonical] || 0) + 1;
  for (const e of m.industry_axis.entries) industryDistribution[e.canonical] = (industryDistribution[e.canonical] || 0) + 1;
}

const summary = {
  record_count: mappings.length,
  with_shape_axis: mappings.filter((m) => m.has_shape_axis).length,
  without_shape_axis: mappings.filter((m) => !m.has_shape_axis).length,
  with_industry_axis: mappings.filter((m) => m.has_industry_axis).length,
  without_industry_axis: mappings.filter((m) => !m.has_industry_axis).length,
  shape_source_counts: countBy(mappings, (m) => m.shape_axis.source),
  industry_source_counts: countBy(mappings, (m) => m.industry_axis.source),
  shape_axis_distribution: shapeDistribution,
  industry_axis_distribution: industryDistribution,
  shape_entries_without_route: Object.entries(SHAPE_AXIS)
    .filter(([, v]) => !v.route)
    .map(([k]) => k),
  industry_entries_without_route: Object.entries(INDUSTRY_AXIS)
    .filter(([, v]) => !v.route)
    .map(([k]) => k),
  open_decisions: [
    'Shape axis entries without a route (Pointed Tip, Razor, Saw, Carbide) need new routes or a decision to fold them into existing categories.',
    'Industry axis entries other than Metalworking have no route yet.',
    'Garden Wood Processing has no canonical industry axis entry.',
    'The product collection `category` enum (circular/straight/serrated/shear/granulator/custom) does not cover the full shape axis.',
  ],
  note: 'Proposal only. No page, route or content file was created or modified.',
};

writeFileSync(
  OUT,
  `${JSON.stringify({ generated_at: new Date().toISOString(), summary, mappings }, null, 2)}\n`,
  'utf8',
);

console.log(
  `axis-mapping: records=${summary.record_count} shape=${summary.with_shape_axis} industry=${summary.with_industry_axis} ` +
    `shape_src=${JSON.stringify(summary.shape_source_counts)} industry_src=${JSON.stringify(summary.industry_source_counts)}`,
);
