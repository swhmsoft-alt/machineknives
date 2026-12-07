/**
 * Phase 6 — unified product entities + supplier links.
 *
 * Rules:
 *   - Raw records are never modified or merged away.
 *   - No cross-supplier merging happens here. Every source record becomes its
 *     own unified entity; merging is only ever proposed later as a dedup
 *     candidate that a human reviews.
 *   - `product_id` is stable: it is allocated once and persisted in
 *     `mappings/id-registry.json`, keyed by `supplier:source_product_id`.
 *     Re-running never renumbers an existing entity.
 *   - All statuses stay unverified. Nothing is marked verified_standard.
 *
 * Run: node scripts/supplier-aggregation/normalize.mjs
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyShape, shapePrefix } from './lib/taxonomy.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const RAW_FILES = [
  resolve(DATA_DIR, 'raw/kaipu-products.json'),
  resolve(DATA_DIR, 'raw/henglida-products.json'),
];
const REGISTRY_FILE = resolve(DATA_DIR, 'mappings/id-registry.json');
const PRODUCTS_FILE = resolve(DATA_DIR, 'normalized/products.json');
const SUPPLIER_PRODUCTS_FILE = resolve(DATA_DIR, 'normalized/supplier-products.json');
const SUPPLIERS_FILE = resolve(DATA_DIR, 'normalized/suppliers.json');

const SUPPLIER_META = {
  kaipu: {
    supplier_id: 'kaipu',
    supplier_name: 'Maanshan Kaipu Machinery Blade Co., Ltd.',
    site: 'https://www.kaipublades.com/',
    record_granularity: 'product',
    notes:
      'id-family detail pages scraped from sitemap.xml; dp-family URLs are access-restricted and were not fetched.',
  },
  henglida: {
    supplier_id: 'henglida',
    supplier_name: 'Henglida (industrial-knife.com)',
    site: 'https://industrial-knife.com/',
    record_granularity: 'series',
    notes:
      'Public site has no product detail pages; only 7 Shape + 14 Industry series pages exist. Single-product fields are structurally unavailable.',
  },
};

function readJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function sourceRecordId(record) {
  return `${record.source_supplier}:${record.source_product_id}`;
}

function allocateId(registry, counters, record, shape) {
  const key = sourceRecordId(record);
  if (registry[key]) return registry[key];
  const prefix = shapePrefix(shape);
  const next = (counters[prefix] || 0) + 1;
  counters[prefix] = next;
  const id = `${prefix}-${String(next).padStart(3, '0')}`;
  registry[key] = id;
  return id;
}

function main() {
  const registry = readJson(REGISTRY_FILE, { ids: {}, counters: {} });
  registry.ids = registry.ids || {};
  registry.counters = registry.counters || {};
  const counters = registry.counters;

  const rawRecords = [];
  for (const file of RAW_FILES) {
    const data = readJson(file, null);
    if (!data || !Array.isArray(data.products)) continue;
    for (const record of data.products) rawRecords.push(record);
  }

  const products = [];
  const supplierProducts = [];
  const supplierCounts = {};

  for (const record of rawRecords) {
    const shape = classifyShape(record);
    const productId = allocateId(registry.ids, counters, record, shape.primary_shape);
    const srcId = sourceRecordId(record);
    supplierCounts[record.source_supplier] = (supplierCounts[record.source_supplier] || 0) + 1;

    products.push({
      product_id: productId,
      canonical_name: record.source_product_name,
      alternative_names: [],
      primary_shape: shape.primary_shape,
      secondary_shapes: shape.secondary_shapes,
      industries: [],
      applications: [],
      product_type: record.record_granularity === 'series' ? 'series' : 'single_product',
      product_family: record.source_category,
      standardization_status: 'needs_verification',
      supplier_count: 1,
      supplier_product_ids: [srcId],
      source_records: [srcId],
      deduplication_status: 'not_evaluated',
      confidence: null,
      review_status: 'pending',
      notes:
        record.record_granularity === 'series'
          ? 'Series-level record: the supplier publishes no single-product pages.'
          : null,
    });

    supplierProducts.push({
      supplier_id: record.source_supplier,
      supplier_name: record.source_supplier_name,
      product_id: productId,
      source_record_id: srcId,
      record_granularity: record.record_granularity,
      source_product_id: record.source_product_id,
      source_model_number: record.source_model_number,
      source_product_url: record.source_product_url,
      source_category: record.source_category,
      source_specifications: record.source_specifications,
      quotation_status: 'not_quoted',
      supply_status: 'unverified',
      verification_status: 'unverified',
      last_checked_at: record.scraped_at,
    });
  }

  const suppliers = Object.values(SUPPLIER_META).map((meta) => ({
    ...meta,
    record_count: supplierCounts[meta.supplier_id] || 0,
    quotation_status: 'not_quoted',
    supply_status: 'unverified',
    verification_status: 'unverified',
  }));

  writeJson(REGISTRY_FILE, registry);
  writeJson(PRODUCTS_FILE, {
    generated_at: new Date().toISOString(),
    note: 'One unified entity per source record. No cross-supplier merging performed; see deduplication/match-candidates.json.',
    product_count: products.length,
    products,
  });
  writeJson(SUPPLIER_PRODUCTS_FILE, {
    generated_at: new Date().toISOString(),
    record_count: supplierProducts.length,
    supplier_products: supplierProducts,
  });
  writeJson(SUPPLIERS_FILE, {
    generated_at: new Date().toISOString(),
    supplier_count: suppliers.length,
    suppliers,
  });

  console.log(
    `normalize: raw=${rawRecords.length} products=${products.length} supplier_products=${supplierProducts.length} ` +
      `registry_ids=${Object.keys(registry.ids).length}`
  );
}

main();
