/**
 * Phase 9 — data quality checks + reports.
 *
 * Implements the 13 checks from the task brief and writes:
 *   reports/missing-fields-report.json
 *   reports/duplicate-report.json
 *   reports/review-queue.json
 *   reports/scrape-report.json (adds the `summary` block)
 *
 * Run: node scripts/supplier-aggregation/quality-check.mjs
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const RAW_FILES = [
  resolve(DATA_DIR, 'raw/kaipu-products.json'),
  resolve(DATA_DIR, 'raw/henglida-products.json'),
];
const PRODUCTS_FILE = resolve(DATA_DIR, 'normalized/products.json');
const SUPPLIER_PRODUCTS_FILE = resolve(DATA_DIR, 'normalized/supplier-products.json');
const CANDIDATES_FILE = resolve(DATA_DIR, 'deduplication/match-candidates.json');
const SHAPE_FILE = resolve(DATA_DIR, 'mappings/shape-mapping.json');
const INDUSTRY_FILE = resolve(DATA_DIR, 'mappings/industry-mapping.json');
const MISSING_FILE = resolve(DATA_DIR, 'reports/missing-fields-report.json');
const DUPLICATE_FILE = resolve(DATA_DIR, 'reports/duplicate-report.json');
const REVIEW_FILE = resolve(DATA_DIR, 'reports/review-queue.json');
const SCRAPE_REPORT_FILE = resolve(DATA_DIR, 'reports/scrape-report.json');

const TRACKED_FIELDS = [
  'source_model_number',
  'source_description',
  'source_material',
  'source_dimensions',
  'source_thickness',
  'source_inner_diameter',
  'source_outer_diameter',
  'source_hardness',
  'source_application',
  'source_moq',
  'source_image_urls',
  'source_specifications',
];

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

function isEmpty(value) {
  if (Array.isArray(value)) return value.length === 0;
  return value === null || value === undefined || value === '';
}

function groupBy(records, keyFn) {
  const map = new Map();
  for (const record of records) {
    const key = keyFn(record);
    if (!key) continue;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(record);
  }
  return map;
}

function main() {
  const raw = [];
  const rawFilesReport = [];
  for (const file of RAW_FILES) {
    const data = readJson(file, null);
    if (!data) {
      rawFilesReport.push({ file, ok: false, error: 'missing_or_invalid_json' });
      continue;
    }
    rawFilesReport.push({ file, ok: true, product_count: data.product_count });
    for (const record of data.products || []) raw.push(record);
  }

  const productsData = readJson(PRODUCTS_FILE, { products: [] });
  const products = productsData.products || [];
  const supplierProductsData = readJson(SUPPLIER_PRODUCTS_FILE, { supplier_products: [] });
  const supplierProducts = supplierProductsData.supplier_products || [];
  const candidatesData = readJson(CANDIDATES_FILE, { candidates: [], counts: {} });
  const candidates = candidatesData.candidates || [];
  const shapeData = readJson(SHAPE_FILE, { entries: [] });
  const industryData = readJson(INDUSTRY_FILE, { entries: [] });

  const srcId = (r) => `${r.source_supplier}:${r.source_product_id}`;

  const missingByField = {};
  for (const field of TRACKED_FIELDS) missingByField[field] = [];
  for (const record of raw) {
    for (const field of TRACKED_FIELDS) {
      if (isEmpty(record[field])) missingByField[field].push(srcId(record));
    }
  }
  const missingSummary = Object.fromEntries(
    Object.entries(missingByField).map(([field, ids]) => [field, ids.length])
  );
  writeJson(MISSING_FILE, {
    generated_at: new Date().toISOString(),
    record_count: raw.length,
    note: 'Missing values are reported, never inferred or filled in.',
    missing_count_by_field: missingSummary,
    missing_record_ids_by_field: missingByField,
  });

  const dupIds = [...groupBy(raw, (r) => `${r.source_supplier}|${r.source_product_id}`).entries()]
    .filter(([, list]) => list.length > 1)
    .map(([key, list]) => ({ key, count: list.length, urls: list.map((r) => r.source_product_url) }));
  const dupUrls = [...groupBy(raw, (r) => r.source_product_url).entries()]
    .filter(([, list]) => list.length > 1)
    .map(([key, list]) => ({ url: key, count: list.length, record_ids: list.map(srcId) }));
  const dupNames = [
    ...groupBy(raw, (r) => String(r.source_product_name || '').toLowerCase().trim()).entries(),
  ]
    .filter(([key, list]) => key && list.length > 1)
    .map(([key, list]) => ({ name: key, count: list.length, record_ids: list.map(srcId) }));
  const dupModels = [
    ...groupBy(raw, (r) => String(r.source_model_number || '').toLowerCase().trim()).entries(),
  ]
    .filter(([key, list]) => key && list.length > 1)
    .map(([key, list]) => ({ model_number: key, count: list.length, record_ids: list.map(srcId) }));

  writeJson(DUPLICATE_FILE, {
    generated_at: new Date().toISOString(),
    note: 'Informational. Duplicate names or model numbers are NOT proof of identity and are not merged.',
    duplicate_source_product_id: dupIds,
    duplicate_source_product_url: dupUrls,
    duplicate_product_name: dupNames,
    duplicate_model_number: dupModels,
  });

  const rawIds = new Set(raw.map(srcId));
  const productSrcIds = new Set(products.flatMap((p) => p.source_records || []));
  const orphanProducts = products.filter((p) => (p.source_records || []).some((id) => !rawIds.has(id)));
  const unlinkedRaw = raw.filter((r) => !productSrcIds.has(srcId(r)));
  const supplierProductsWithoutRaw = supplierProducts.filter((sp) => !rawIds.has(sp.source_record_id));

  const invalidImages = [];
  for (const record of raw) {
    for (const url of record.source_image_urls || []) {
      if (!/^https?:\/\//i.test(url)) invalidImages.push({ record_id: srcId(record), url });
    }
  }

  const shapeByProduct = new Map((shapeData.entries || []).map((e) => [e.product_id, e]));
  const industryByProduct = new Map((industryData.entries || []).map((e) => [e.product_id, e]));
  const productsWithoutMapping = products.filter((p) => {
    const shape = shapeByProduct.get(p.product_id);
    const industry = industryByProduct.get(p.product_id);
    const noShape = !shape || (!shape.primary_shape && (shape.secondary_shapes || []).length === 0);
    const noIndustry = !industry || (industry.industries || []).length === 0;
    return noShape && noIndustry;
  });

  const reviewQueue = [];
  for (const record of raw) {
    const reasons = [];
    if (record.extraction_status !== 'ok') reasons.push(`extraction_status:${record.extraction_status}`);
    if (record.source_description_encrypted) reasons.push('description_partially_encrypted_on_source');
    if (record.record_granularity === 'series') reasons.push('series_level_record_no_single_product_page');
    if (isEmpty(record.source_model_number)) reasons.push('missing_model_number');
    if (reasons.length > 0) {
      reviewQueue.push({ type: 'raw_record', record_id: srcId(record), url: record.source_product_url, reasons });
    }
  }
  for (const product of products) {
    if (product.review_status === 'needs_review') {
      reviewQueue.push({ type: 'taxonomy', product_id: product.product_id, reasons: ['shape_or_industry_mapping_needs_review'] });
    }
  }
  for (const candidate of candidates) {
    if (candidate.match_type === 'needs_review') {
      reviewQueue.push({ type: 'dedup_candidate', source_record_ids: candidate.source_record_ids, reasons: candidate.match_evidence });
    }
  }

  writeJson(REVIEW_FILE, {
    generated_at: new Date().toISOString(),
    item_count: reviewQueue.length,
    note: 'Every item requires a human decision. Nothing here has been auto-approved.',
    items: reviewQueue,
  });

  const checks = [
    { id: 1, name: 'every raw record has a supplier name', passed: raw.every((r) => !!r.source_supplier) },
    { id: 2, name: 'every raw record has a source URL', passed: raw.every((r) => !!r.source_product_url) },
    { id: 3, name: 'original product name preserved', passed: raw.every((r) => !!r.source_product_name) },
    { id: 4, name: 'no duplicate source_product_id', passed: dupIds.length === 0, detail: dupIds.length },
    { id: 5, name: 'no duplicate source_product_url', passed: dupUrls.length === 0, detail: dupUrls.length },
    { id: 6, name: 'model number present', passed: missingSummary.source_model_number === 0, detail: missingSummary.source_model_number },
    { id: 7, name: 'specifications present', passed: missingSummary.source_specifications === 0, detail: missingSummary.source_specifications },
    { id: 8, name: 'no invalid image URL', passed: invalidImages.length === 0, detail: invalidImages.length },
    { id: 9, name: 'no product without any taxonomy mapping', passed: productsWithoutMapping.length === 0, detail: productsWithoutMapping.length },
    { id: 10, name: 'no unified product without supplier link', passed: products.every((p) => (p.supplier_product_ids || []).length > 0) },
    { id: 11, name: 'no cross-product merge performed', passed: products.every((p) => (p.source_records || []).length === 1) },
    { id: 12, name: 'all JSON files parse', passed: rawFilesReport.every((f) => f.ok), detail: rawFilesReport },
    {
      id: 13,
      name: 'supplier records trace back to raw data',
      passed: supplierProductsWithoutRaw.length === 0 && unlinkedRaw.length === 0,
      detail: { supplierProductsWithoutRaw: supplierProductsWithoutRaw.length, unlinkedRaw: unlinkedRaw.length },
    },
  ];

  const report = readJson(SCRAPE_REPORT_FILE, { suppliers: {} });
  const kaipu = report.suppliers?.kaipu || {};
  const henglida = report.suppliers?.henglida || {};
  report.summary = {
    generated_at: new Date().toISOString(),
    kaipu_scraped_product_count: kaipu.raw_record_count ?? null,
    henglida_scraped_record_count: henglida.raw_record_count ?? null,
    henglida_product_detail_pages: 0,
    successful_detail_pages: kaipu.successful_detail_pages ?? null,
    failed_detail_pages: kaipu.failed_detail_pages ?? null,
    raw_record_total: raw.length,
    unified_product_count: products.length,
    exact_match_candidate_count: candidatesData.counts?.exact_match_candidate ?? 0,
    similar_product_count: candidatesData.counts?.similar_product ?? 0,
    needs_review_count: candidatesData.counts?.needs_review ?? 0,
    verified_standard_count: products.filter((p) => p.standardization_status === 'verified_standard').length,
    supply_conditions_unverified_count: supplierProducts.filter((sp) => sp.supply_status === 'unverified').length,
    checks,
    orphan_products: orphanProducts.length,
  };
  writeJson(SCRAPE_REPORT_FILE, report);

  console.log(
    `quality: raw=${raw.length} products=${products.length} review_items=${reviewQueue.length} ` +
      `checks_failed=${checks.filter((c) => !c.passed).length}`
  );
}

main();
