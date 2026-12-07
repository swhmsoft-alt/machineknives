/**
 * Phase 8 — deduplication candidates.
 *
 * Nothing is merged and no raw record is removed. This script only emits
 * review candidates, using the layered strategy from the task brief:
 *   L1 model exact match
 *   L2 normalized name match
 *   L3 key specification match
 *   L4 use / structure match (shape + industry + name tokens)
 *   L5 loose semantic overlap -> needs_review only
 *
 * Guardrails:
 *   - a model number alone never yields exact_match_candidate
 *   - circular / slitter / granulator / shredder / crusher wording is never
 *     treated as proof of identity
 *   - any pair involving a series-level record is capped at needs_review
 *
 * Run: node scripts/supplier-aggregation/dedupe.mjs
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
const OUT_FILE = resolve(DATA_DIR, 'deduplication/match-candidates.json');

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'of', 'in', 'to', 'a', 'an',
  'blade', 'blades', 'knife', 'knives', 'industrial', 'high', 'quality',
  'precision', 'custom', 'china', 'manufacturers', 'suppliers', 'factory',
  'exporter', 'use', 'used', 'using', 'new', 'best', 'professional',
]);

const CONFLICT_GROUPS = [
  ['granulator', 'shredder', 'crusher'],
  ['circular', 'straight'],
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

function normalizeName(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function tokens(value) {
  return normalizeName(value)
    .split(' ')
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function jaccard(a, b) {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let inter = 0;
  for (const t of setA) if (setB.has(t)) inter += 1;
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

function modelKey(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

const SPEC_FIELDS = [
  'source_material',
  'source_dimensions',
  'source_thickness',
  'source_inner_diameter',
  'source_outer_diameter',
  'source_hardness',
];

function specOverlap(a, b) {
  const equal = [];
  for (const field of SPEC_FIELDS) {
    const va = normalizeName(a[field]);
    const vb = normalizeName(b[field]);
    if (va && vb && va === vb) equal.push(field);
  }
  return equal;
}

function hasConflict(a, b) {
  const ta = new Set(tokens(a.source_product_name));
  const tb = new Set(tokens(b.source_product_name));
  for (const group of CONFLICT_GROUPS) {
    const hitA = group.find((w) => ta.has(w));
    const hitB = group.find((w) => tb.has(w));
    if (hitA && hitB && hitA !== hitB) return `${hitA} vs ${hitB}`;
  }
  return null;
}

function classifyPair(a, b) {
  const evidence = [];
  const modelA = modelKey(a.source_model_number);
  const modelB = modelKey(b.source_model_number);
  const modelEqual = modelA !== '' && modelA === modelB;
  const nameA = normalizeName(a.source_product_name);
  const nameB = normalizeName(b.source_product_name);
  const nameEqual = nameA !== '' && nameA === nameB;
  const sameCategory = normalizeName(a.source_category) === normalizeName(b.source_category);
  const equalSpecs = specOverlap(a, b);
  const sim = jaccard(tokens(a.source_product_name), tokens(b.source_product_name));
  const conflict = hasConflict(a, b);
  const seriesInvolved = a.record_granularity === 'series' || b.record_granularity === 'series';

  if (modelEqual) evidence.push(`model_equal:${modelA}`);
  if (nameEqual) evidence.push('name_equal');
  if (sameCategory) evidence.push('same_source_category');
  if (equalSpecs.length > 0) evidence.push(`equal_specs:${equalSpecs.join(',')}`);
  if (sim > 0) evidence.push(`name_token_jaccard:${sim.toFixed(2)}`);
  if (conflict) evidence.push(`conflicting_terms:${conflict}`);

  let matchType = null;
  let confidence = null;

  if (modelEqual && sameCategory && equalSpecs.length > 0) {
    matchType = 'exact_match_candidate';
    confidence = 0.8;
  } else if (modelEqual) {
    matchType = 'needs_review';
    confidence = 0.4;
    evidence.push('model_equal_but_use_or_specs_differ');
  } else if (nameEqual && (sameCategory || equalSpecs.length > 0)) {
    matchType = 'similar_product';
    confidence = 0.6;
  } else if (nameEqual) {
    matchType = 'needs_review';
    confidence = 0.4;
  } else if (sim >= 0.5 && sameCategory) {
    matchType = 'similar_product';
    confidence = 0.5;
  } else if (sim >= 0.35) {
    matchType = 'needs_review';
    confidence = 0.3;
  }

  if (matchType === null) return null;

  if (conflict && matchType !== 'needs_review') {
    matchType = 'needs_review';
    confidence = Math.min(confidence, 0.3);
  }
  if (seriesInvolved && matchType !== 'needs_review') {
    matchType = 'needs_review';
    confidence = Math.min(confidence, 0.3);
    evidence.push('series_granularity_involved');
  }

  return { match_type: matchType, confidence, evidence };
}

function main() {
  const raw = [];
  for (const file of RAW_FILES) {
    const data = readJson(file, null);
    if (!data || !Array.isArray(data.products)) continue;
    for (const record of data.products) raw.push(record);
  }

  const productsData = readJson(PRODUCTS_FILE, { products: [] });
  const productIdBySource = new Map();
  for (const product of productsData.products || []) {
    for (const src of product.source_records || []) productIdBySource.set(src, product.product_id);
  }

  const candidates = [];
  for (let i = 0; i < raw.length; i += 1) {
    for (let j = i + 1; j < raw.length; j += 1) {
      const a = raw[i];
      const b = raw[j];
      const result = classifyPair(a, b);
      if (!result) continue;
      const srcA = `${a.source_supplier}:${a.source_product_id}`;
      const srcB = `${b.source_supplier}:${b.source_product_id}`;
      candidates.push({
        product_id_candidate: [productIdBySource.get(srcA) || null, productIdBySource.get(srcB) || null],
        source_record_ids: [srcA, srcB],
        match_type: result.match_type,
        match_evidence: result.evidence,
        confidence: result.confidence,
        review_status: 'pending',
      });
    }
  }

  const counts = { exact_match_candidate: 0, similar_product: 0, needs_review: 0 };
  for (const c of candidates) counts[c.match_type] += 1;

  writeJson(OUT_FILE, {
    generated_at: new Date().toISOString(),
    note: 'Candidates only. No record was merged or deleted; raw data is untouched.',
    pair_count: candidates.length,
    counts,
    candidates,
  });

  console.log(
    `dedupe: pairs=${candidates.length} exact=${counts.exact_match_candidate} ` +
      `similar=${counts.similar_product} needs_review=${counts.needs_review}`
  );
}

main();
