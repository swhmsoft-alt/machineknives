/**
 * Phase 4 — Henglida series-level scrape.
 *
 * Finding from phase 2: the public Henglida site exposes **no product detail
 * pages**. `website.xml` and `rss.xml` only list 7 Shape + 14 Industry category
 * pages, and those pages contain no product links. Therefore every record
 * produced here is a series/category record (`record_granularity: "series"`)
 * and single-product fields such as `source_model_number` stay `null`.
 * Nothing is inferred or invented.
 *
 * Output:
 *   src/data/supplier-aggregation/raw/henglida-products.json
 *   src/data/supplier-aggregation/reports/scrape-report.json (henglida section)
 *   src/data/supplier-aggregation/raw/.cache/henglida/*.html
 *
 * Run: node scripts/supplier-aggregation/scrape-henglida.mjs [--limit N] [--refresh]
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchText, parseSitemapLocs, sleep } from './lib/http.mjs';
import { extractImages, extractTitle, sliceText, stripTags } from './lib/html.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const RAW_FILE = resolve(DATA_DIR, 'raw/henglida-products.json');
const REPORT_FILE = resolve(DATA_DIR, 'reports/scrape-report.json');
const CACHE_DIR = resolve(DATA_DIR, 'raw/.cache/henglida');

const SITEMAP = 'https://industrial-knife.com/website.xml';
const BASE = 'https://industrial-knife.com/';
const SUPPLIER_ID = 'henglida';
const SUPPLIER_NAME = 'Henglida (industrial-knife.com)';
const REQUEST_INTERVAL_MS = 1500;

const argv = process.argv.slice(2);
const limitArg = argv.indexOf('--limit');
const LIMIT = limitArg !== -1 ? Number.parseInt(argv[limitArg + 1], 10) : null;
const REFRESH = argv.includes('--refresh');

const CATEGORY_URL_RE = /^https:\/\/industrial-knife\.com\/([12]-\d+-[a-z0-9-]+)\.html$/i;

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

function cachePathFor(slug) {
  return resolve(CACHE_DIR, `${slug}.html`);
}

function seriesName(text, slug) {
  const doubled = /Blades By (?:Shape|Industry)\s*\n([^\n]{3,80})\n\1/i.exec(text);
  if (doubled) return doubled[1].trim();
  const single = /Blades By (?:Shape|Industry)\s*\n([^\n]{3,80})/i.exec(text);
  if (single) return single[1].trim();
  return slug;
}

function labelValuePairs(text) {
  const pairs = [];
  for (const line of text.split('\n')) {
    const m = /^([A-Za-z][A-Za-z0-9 ()\/Фф.\-]{2,40}):\s*(.+)$/.exec(line.trim());
    if (m) pairs.push({ label: m[1].trim(), value: m[2].trim() });
  }
  return pairs;
}

function derivedPairs(text) {
  const pairs = [];
  const push = (label, value) => {
    if (value) pairs.push({ label, value: value.trim() });
  };
  const materials = /materials[^.]{0,80}?including\s+([^.]+)\./i.exec(text);
  push('materials_list', materials ? materials[1] : null);
  const tolerance = /thickness tolerance of\s+([^.,]+)/i.exec(text);
  push('thickness_tolerance', tolerance ? tolerance[1] : null);
  const roughness = /surface roughness of\s+([^.,]+)/i.exec(text);
  push('surface_roughness', roughness ? roughness[1] : null);
  const leadTime = /in as few as\s+([^.]+?)(?:\.|$)/i.exec(text);
  push('production_lead_time', leadTime ? leadTime[1] : null);
  return pairs;
}

function pairValue(pairs, patterns) {
  for (const pair of pairs) {
    for (const pattern of patterns) {
      if (pattern.test(pair.label)) return pair.value;
    }
  }
  return null;
}

function parseSeries(url, html) {
  const slugMatch = CATEGORY_URL_RE.exec(url);
  const slug = slugMatch ? slugMatch[1] : null;
  const text = stripTags(html);
  const name = seriesName(text, slug);

  const specifications = [...labelValuePairs(text), ...derivedPairs(text)];
  const description = sliceText(text, name, [
    'Samples',
    'Send an Inquiry',
    'Other Products',
    'Contact Us',
    'A selection of',
  ], 3000);

  const images = extractImages(html, BASE, (src) => /products\//i.test(src));

  const record = {
    source_supplier: SUPPLIER_ID,
    source_supplier_name: SUPPLIER_NAME,
    record_granularity: 'series',
    source_product_id: slug,
    source_category: name,
    source_category_slug: slug,
    source_category_url: url,
    source_product_name: name,
    source_product_url: url,
    source_model_number: null,
    source_brand: null,
    source_description: description,
    source_description_encrypted: false,
    source_material: pairValue(specifications, [/^materials_list$/i, /material/i]),
    source_dimensions: pairValue(specifications, [/dimension/i, /^size$/i]),
    source_thickness: pairValue(specifications, [/thick/i]),
    source_inner_diameter: pairValue(specifications, [/inner\s*dia/i, /bore/i]),
    source_outer_diameter: pairValue(specifications, [/outer\s*dia/i, /diameter/i]),
    source_hardness: pairValue(specifications, [/hardness/i, /hrc/i]),
    source_application: null,
    source_moq: null,
    source_image_urls: images,
    source_specifications: specifications,
    source_page_title: extractTitle(html),
    scraped_at: new Date().toISOString(),
    extraction_status: 'ok',
    missing_fields: [],
  };

  const required = [
    'source_product_id',
    'source_product_name',
    'source_product_url',
    'source_category',
    'source_description',
    'source_specifications',
    'source_image_urls',
  ];
  record.missing_fields = required.filter((field) => {
    const value = record[field];
    if (Array.isArray(value)) return value.length === 0;
    return value === null || value === undefined || value === '';
  });
  // Single-product fields are structurally unavailable on this supplier.
  record.missing_fields.push('source_model_number', 'source_moq');
  if (!record.source_product_name) record.extraction_status = 'failed';
  else if (record.missing_fields.length > 0) record.extraction_status = 'partial';
  return record;
}

async function main() {
  const sitemapRes = fetchText(SITEMAP, { timeoutSec: 60 });
  if (!sitemapRes.ok) {
    console.error(`henglida sitemap failed: ${sitemapRes.error}`);
    process.exitCode = 1;
    return;
  }
  const locs = parseSitemapLocs(sitemapRes.body);
  const categoryUrls = locs.filter((u) => CATEGORY_URL_RE.test(u));
  const targets = LIMIT ? categoryUrls.slice(0, LIMIT) : categoryUrls;

  const records = [];
  const failures = [];
  let fetched = 0;
  let fromCache = 0;

  for (const url of targets) {
    const slug = CATEGORY_URL_RE.exec(url)[1];
    const cachePath = cachePathFor(slug);
    let html = null;
    if (!REFRESH && existsSync(cachePath)) {
      html = readFileSync(cachePath, 'utf8');
      fromCache += 1;
    } else {
      const res = fetchText(url);
      fetched += 1;
      await sleep(REQUEST_INTERVAL_MS);
      if (!res.ok) {
        failures.push({ url, http_status: res.status, error: res.error });
        continue;
      }
      html = res.body;
      mkdirSync(dirname(cachePath), { recursive: true });
      writeFileSync(cachePath, html, 'utf8');
    }

    const record = parseSeries(url, html);
    if (record.extraction_status === 'failed') {
      failures.push({ url, http_status: 200, error: 'parse_failed_missing_name' });
    }
    records.push(record);
  }

  writeJson(RAW_FILE, {
    generated_at: new Date().toISOString(),
    source_supplier: SUPPLIER_ID,
    source_supplier_name: SUPPLIER_NAME,
    source_entry: 'https://industrial-knife.com/products.html',
    discovery: SITEMAP,
    record_granularity: 'series',
    product_count: records.length,
    products: records,
  });

  const report = readJson(REPORT_FILE, { suppliers: {} });
  report.suppliers = report.suppliers || {};
  report.suppliers[SUPPLIER_ID] = {
    generated_at: new Date().toISOString(),
    entry: 'https://industrial-knife.com/products.html',
    discovery: SITEMAP,
    robots_notes: 'robots.txt is fully permissive (empty Disallow).',
    sitemap_loc_count: locs.length,
    category_url_count: categoryUrls.length,
    product_detail_pages_found: 0,
    product_detail_note:
      'No product detail pages exist publicly: website.xml and rss.xml list only 7 Shape + 13 Industry category pages, and those pages contain no product links.',
    attempted_series_pages: targets.length,
    fetched_now: fetched,
    served_from_cache: fromCache,
    successful_series_pages: records.filter((r) => r.extraction_status !== 'failed').length,
    failed_series_pages: failures.length,
    failures,
    raw_record_count: records.length,
    record_granularity: 'series',
  };
  writeJson(REPORT_FILE, report);

  console.log(
    `henglida: targets=${targets.length} records=${records.length} failures=${failures.length} ` +
      `fetched=${fetched} cache=${fromCache} category_urls=${categoryUrls.length}`
  );
}

await main();
