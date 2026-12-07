/**
 * Phase 7 — Shape / Industry mapping.
 *
 * Produces candidate mappings only. Anything without a keyword hit, or with
 * more than one shape hit, is flagged `needs_review`. Supplier categories are
 * preserved untouched; no website menu or page is modified.
 *
 * Run: node scripts/supplier-aggregation/map-taxonomy.mjs
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INDUSTRIES, SHAPES, classifyIndustry, classifyShape } from './lib/taxonomy.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const RAW_FILES = [
  resolve(DATA_DIR, 'raw/kaipu-products.json'),
  resolve(DATA_DIR, 'raw/henglida-products.json'),
];
const PRODUCTS_FILE = resolve(DATA_DIR, 'normalized/products.json');
const SHAPE_FILE = resolve(DATA_DIR, 'mappings/shape-mapping.json');
const INDUSTRY_FILE = resolve(DATA_DIR, 'mappings/industry-mapping.json');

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

function main() {
  const rawById = new Map();
  for (const file of RAW_FILES) {
    const data = readJson(file, null);
    if (!data || !Array.isArray(data.products)) continue;
    for (const record of data.products) {
      rawById.set(`${record.source_supplier}:${record.source_product_id}`, record);
    }
  }

  const productsData = readJson(PRODUCTS_FILE, { products: [] });
  const products = Array.isArray(productsData.products) ? productsData.products : [];

  const shapeEntries = [];
  const industryEntries = [];
  let shapeNeedsReview = 0;
  let industryNeedsReview = 0;
  let unmapped = 0;

  for (const product of products) {
    const srcId = product.source_records && product.source_records[0];
    const record = rawById.get(srcId);
    if (!record) continue;

    const shape = classifyShape(record);
    const industry = classifyIndustry(record);

    product.primary_shape = shape.primary_shape;
    product.secondary_shapes = shape.secondary_shapes;
    product.industries = industry.industries;
    product.review_status = shape.needs_review || industry.needs_review ? 'needs_review' : 'pending';

    if (shape.needs_review) shapeNeedsReview += 1;
    if (industry.needs_review) industryNeedsReview += 1;
    if (!shape.primary_shape && industry.industries.length === 0) unmapped += 1;

    shapeEntries.push({
      product_id: product.product_id,
      source_record_id: srcId,
      primary_shape: shape.primary_shape,
      secondary_shapes: shape.secondary_shapes,
      needs_review: shape.needs_review,
      evidence: shape.evidence,
    });
    industryEntries.push({
      product_id: product.product_id,
      source_record_id: srcId,
      industries: industry.industries,
      needs_review: industry.needs_review,
      evidence: industry.evidence,
    });
  }

  writeJson(SHAPE_FILE, {
    generated_at: new Date().toISOString(),
    taxonomy: SHAPES,
    note: 'Candidate mapping only. needs_review entries must be decided by a human.',
    entry_count: shapeEntries.length,
    needs_review_count: shapeNeedsReview,
    entries: shapeEntries,
  });
  writeJson(INDUSTRY_FILE, {
    generated_at: new Date().toISOString(),
    taxonomy: INDUSTRIES,
    note: 'Candidate mapping only. A product may map to several industries; needs_review entries must be decided by a human.',
    entry_count: industryEntries.length,
    needs_review_count: industryNeedsReview,
    entries: industryEntries,
  });
  writeJson(PRODUCTS_FILE, { ...productsData, products });

  console.log(
    `taxonomy: entries=${shapeEntries.length} shape_needs_review=${shapeNeedsReview} ` +
      `industry_needs_review=${industryNeedsReview} fully_unmapped=${unmapped}`
  );
}

main();
