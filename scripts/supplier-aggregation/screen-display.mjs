/**
 * Stage 12 (revised) — frontend display readiness + backend procurement routing.
 *
 * Policy (set by the site owner):
 *   1. Supplier identity and procurement data are BACKEND ONLY. They must never
 *      reach the frontend; they exist so an inquiry can be routed to the right
 *      company.
 *   2. Frontend fields are split into necessary / secondary. Missing secondary
 *      fields do NOT block listing — they are completed manually later.
 *   3. Category is expected to exist because products come from supplier
 *      category pages; only sitemap-only records are provenance-flagged.
 *
 * Outputs:
 *   src/data/supplier-aggregation/screening/display-readiness.json
 *   src/data/supplier-aggregation/reports/screening-report.json
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');

function readJson(rel, fallback) {
  const path = resolve(DATA_DIR, rel);
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, 'utf8'));
}

function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

/** Fields a product page cannot go live without. */
const NECESSARY_FIELDS = [
  { field: 'source_product_name', label: 'product name' },
  { field: 'source_category', label: 'supplier category (shape or industry axis source)' },
  { field: 'source_image_urls', label: 'reference image (own asset must be produced)' },
  { field: 'source_description', label: 'description source text (must be rewritten, never copied)' },
];

/** Fields that improve the page but do not block listing. */
const SECONDARY_FIELDS = [
  { field: 'source_model_number', label: 'model number' },
  { field: 'source_specifications', label: 'specification table' },
  { field: 'source_material', label: 'material' },
  { field: 'source_dimensions', label: 'dimensions' },
  { field: 'source_thickness', label: 'thickness' },
  { field: 'source_inner_diameter', label: 'inner diameter' },
  { field: 'source_outer_diameter', label: 'outer diameter' },
  { field: 'source_hardness', label: 'hardness' },
  { field: 'source_application', label: 'application' },
  { field: 'source_moq', label: 'MOQ' },
];

/** Never rendered on the frontend. */
const BACKEND_ONLY_FIELDS = [
  'supplier_id',
  'supplier_name',
  'company_name_variants',
  'supplier_contact',
  'source_record_id',
  'source_product_url',
  'source_image_urls',
  'source_model_number',
];

const products = readJson('normalized/products.json', { products: [] }).products || [];
const supplierProducts = readJson('normalized/supplier-products.json', { supplier_products: [] }).supplier_products || [];
const provenance = readJson('reports/category-provenance.json', { kaipu_products: [], henglida_records: [] });
const candidates = readJson('deduplication/match-candidates.json', { candidates: [] }).candidates || [];

const pickRecords = (file) => file.products || file.records || file.series || [];
const rawRecords = [
  ...pickRecords(readJson('raw/kaipu-products.json', {})),
  ...pickRecords(readJson('raw/henglida-products.json', {})),
];
const rawById = new Map(rawRecords.map((r) => [`${r.source_supplier}:${r.source_product_id}`, r]));
const supplyById = new Map(supplierProducts.map((sp) => [sp.product_id, sp]));

const provenanceByRecord = new Map();
for (const p of [...(provenance.kaipu_products || []), ...(provenance.henglida_records || [])]) {
  provenanceByRecord.set(p.source_record_id, p);
}

const conflictTypes = new Map();
for (const c of candidates) {
  if (c.review_status && c.review_status !== 'pending') continue;
  for (const id of c.product_id_candidate || []) {
    if (!conflictTypes.has(id)) conflictTypes.set(id, new Set());
    conflictTypes.get(id).add(c.match_type);
  }
}

const hasValue = (value) => {
  if (value === null || value === undefined || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  return true;
};

const records = products.map((product) => {
  const supply = supplyById.get(product.product_id) || {};
  const raw = rawById.get(supply.source_record_id) || {};
  const prov = provenanceByRecord.get(supply.source_record_id) || {};

  const missingNecessary = NECESSARY_FIELDS.filter((f) => !hasValue(raw[f.field])).map((f) => f.field);
  const missingSecondary = SECONDARY_FIELDS.filter((f) => !hasValue(raw[f.field])).map((f) => f.field);
  const listable = missingNecessary.length === 0;
  const conflicts = conflictTypes.get(product.product_id);

  return {
    product_id: product.product_id,
    canonical_name: product.canonical_name,
    record_granularity: supply.record_granularity || null,
    listable,
    missing_necessary_fields: missingNecessary,
    missing_secondary_fields: missingSecondary,
    needs_manual_completion: missingSecondary.length > 0,
    manual_completion_fields: missingSecondary,
    flags: {
      provenance: prov.provenance || 'unknown',
      sitemap_only_possible_historical: prov.provenance === 'sitemap_only_possible_historical',
      series_level_record: supply.record_granularity === 'series',
      duplicate_review_required: Boolean(conflicts),
      duplicate_candidate_types: conflicts ? [...conflicts] : [],
      backend_supplier_unverified: true,
    },
    frontend: {
      allowed_fields: ['canonical_name', 'shape_axis', 'industry_axis', 'description_rewritten', 'own_image_asset', 'specs_when_verified'],
      forbidden_fields: BACKEND_ONLY_FIELDS,
    },
    backend_routing: {
      frontend_visible: false,
      supplier_id: supply.supplier_id || null,
      supplier_name: supply.supplier_name || null,
      source_record_id: supply.source_record_id || null,
      source_product_url: supply.source_product_url || null,
      quotation_status: supply.quotation_status || null,
      supply_status: supply.supply_status || null,
      verification_status: supply.verification_status || null,
    },
  };
});

const countBy = (list, key) =>
  list.reduce((acc, item) => {
    const k = typeof key === 'function' ? key(item) : item[key];
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});

const secondaryMissingCounts = {};
for (const f of SECONDARY_FIELDS) {
  secondaryMissingCounts[f.field] = records.filter((r) => r.missing_secondary_fields.includes(f.field)).length;
}
const necessaryMissingCounts = {};
for (const f of NECESSARY_FIELDS) {
  necessaryMissingCounts[f.field] = records.filter((r) => r.missing_necessary_fields.includes(f.field)).length;
}

const summary = {
  record_count: records.length,
  listable_count: records.filter((r) => r.listable).length,
  hold_missing_necessary_count: records.filter((r) => !r.listable).length,
  needs_manual_completion_count: records.filter((r) => r.needs_manual_completion).length,
  sitemap_only_count: records.filter((r) => r.flags.sitemap_only_possible_historical).length,
  series_level_count: records.filter((r) => r.flags.series_level_record).length,
  duplicate_review_count: records.filter((r) => r.flags.duplicate_review_required).length,
  necessary_missing_counts: necessaryMissingCounts,
  secondary_missing_counts: secondaryMissingCounts,
  provenance_counts: countBy(records, (r) => r.flags.provenance),
  note: 'Missing secondary fields do not block listing; they are completed manually. Supplier identity stays backend-only.',
};

writeJson(resolve(DATA_DIR, 'screening/display-readiness.json'), {
  generated_at: new Date().toISOString(),
  policy: {
    necessary_fields: NECESSARY_FIELDS,
    secondary_fields: SECONDARY_FIELDS,
    backend_only_fields: BACKEND_ONLY_FIELDS,
  },
  summary,
  records,
});

writeJson(resolve(DATA_DIR, 'reports/screening-report.json'), {
  generated_at: new Date().toISOString(),
  summary,
});

console.log(
  `display-readiness: records=${summary.record_count} listable=${summary.listable_count} ` +
    `hold=${summary.hold_missing_necessary_count} manual_completion=${summary.needs_manual_completion_count} ` +
    `sitemap_only=${summary.sitemap_only_count} duplicates=${summary.duplicate_review_count}`,
);
