/**
 * Phase 3 — Kaipu product scrape.
 *
 * Discovery: https://www.kaipublades.com/sitemap.xml (robots.txt forbids every
 * URL with a query string, so paginated list URLs are off limits).
 *
 * Only the `id` family `/{category}/{numeric-id}.html` is scraped. The `dp`
 * family (`/dp-*-k*.html`) answers with an access-control redirect
 * (`window.location="/access/?action=unlock"`) and is therefore recorded as
 * `access_restricted` and never fetched or bypassed.
 *
 * Output:
 *   src/data/supplier-aggregation/raw/kaipu-products.json
 *   src/data/supplier-aggregation/reports/scrape-report.json (kaipu section)
 *   src/data/supplier-aggregation/raw/.cache/kaipu/*.html (local fetch cache)
 *
 * Run: node scripts/supplier-aggregation/scrape-kaipu.mjs [--limit N] [--refresh]
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchText, parseSitemapLocs, sleep } from './lib/http.mjs';
import {
  extractImages,
  extractTables,
  extractTitle,
  stripTags,
  tablePairs,
} from './lib/html.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const RAW_FILE = resolve(DATA_DIR, 'raw/kaipu-products.json');
const REPORT_FILE = resolve(DATA_DIR, 'reports/scrape-report.json');
const CACHE_DIR = resolve(DATA_DIR, 'raw/.cache/kaipu');
const CACHE_INDEX = resolve(CACHE_DIR, 'cache-index.json');

const SITEMAP = 'https://www.kaipublades.com/sitemap.xml';
const SUPPLIER_ID = 'kaipu';
const SUPPLIER_NAME = 'Maanshan Kaipu Machinery Blade Co., Ltd.';
const REQUEST_INTERVAL_MS = 1500;

const argv = process.argv.slice(2);
const limitArg = argv.indexOf('--limit');
const LIMIT = limitArg !== -1 ? Number.parseInt(argv[limitArg + 1], 10) : null;
const REFRESH = argv.includes('--refresh');

const ID_FAMILY_RE = /^https:\/\/www\.kaipublades\.com\/([a-z0-9-]+)\/(\d+)\.html$/i;
const DP_FAMILY_RE = /^https:\/\/www\.kaipublades\.com\/dp-[a-z0-9-]+-k\d+\.html$/i;

const SPEC_LABEL_MAP = {
  source_material: [/material/i, /steel/i, /grade/i],
  source_dimensions: [/dimension/i, /size/i, /overall/i],
  source_thickness: [/thick/i],
  source_inner_diameter: [/inner\s*dia/i, /bore/i, /arbor/i],
  source_outer_diameter: [/outer\s*dia/i, /diameter/i],
  source_hardness: [/hardness/i, /hrc/i],
  source_application: [/application/i, /usage/i, /use\s*for/i],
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

function cachePathFor(url) {
  const m = ID_FAMILY_RE.exec(url);
  return m ? resolve(CACHE_DIR, `${m[2]}.html`) : null;
}

function specValue(pairs, patterns) {
  for (const pair of pairs) {
    for (const pattern of patterns) {
      if (pattern.test(pair.label)) return pair.value;
    }
  }
  return null;
}

function findLdProperty(jsonLd, pattern) {
  const props = Array.isArray(jsonLd.additionalProperty) ? jsonLd.additionalProperty : [];
  for (const prop of props) {
    if (prop && typeof prop.name === 'string' && pattern.test(prop.name) && prop.value) {
      return String(prop.value);
    }
  }
  return null;
}

function parseAttributes(html) {
  const pairs = [];
  const re =
    /<span class=['"]attr_title['"][^>]*>([\s\S]*?)<\/span>[\s\S]{0,60}?<span class=['"]attr_content['"][^>]*>([\s\S]*?)<\/span>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const label = stripTags(m[1]).replace(/\n/g, ' ').trim();
    const value = stripTags(m[2]).replace(/\n/g, ' ').trim();
    if (label && value) pairs.push({ label, value });
  }
  return pairs;
}

function parseParameterTable(html) {
  const start = html.indexOf('<div class="parameter">');
  if (start === -1) return [];
  const end = html.indexOf('</div>', start);
  const slice = html.slice(start, end === -1 ? start + 20000 : end);
  return tablePairs(extractTables(slice));
}

function parseDescription(html) {
  const marker = html.indexOf('id="attributes-fold"');
  if (marker === -1) return null;
  const tagEnd = html.indexOf('>', marker);
  const start = tagEnd === -1 ? marker : tagEnd + 1;
  const end = html.indexOf('<input type="hidden" value=', start);
  const slice = html.slice(start, end === -1 ? start + 60000 : end);
  const text = stripTags(slice);
  return text.length > 0 ? text : null;
}

function parseJsonLdProduct(html) {
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      const data = JSON.parse(m[1]);
      const graph = Array.isArray(data['@graph']) ? data['@graph'] : [data];
      const product = graph.find((node) => node && node['@type'] === 'Product');
      if (product) return product;
    } catch {
      /* malformed block — ignore, fall back to HTML anchors */
    }
  }
  return null;
}

function galleryImages(html, url) {
  const start = html.indexOf('proImg8');
  const end = html.indexOf('PRODUCT ATTRIBUTES');
  const slice = start !== -1 && end > start ? html.slice(start, end) : html;
  return extractImages(slice, url, (src) => /\/product\//i.test(src));
}

function parseDetail(url, html) {
  const idMatch = ID_FAMILY_RE.exec(url);
  const categorySlug = idMatch ? idMatch[1] : null;
  const sourceProductId = idMatch ? idMatch[2] : null;

  const jsonLd = parseJsonLdProduct(html);
  const pairs = [...parseAttributes(html), ...parseParameterTable(html)];
  const pageTitle = extractTitle(html);

  const h1 = /<h1[^>]*class=["'][^"']*proImg8-title[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  const nameFromH1 = h1 ? stripTags(h1[1]).replace(/\n/g, ' ').trim() : null;
  const sourceProductName = nameFromH1 || (jsonLd && jsonLd.name) || pageTitle;

  const categoryFromLd = jsonLd && Array.isArray(jsonLd.category) ? jsonLd.category[0] : null;
  const categoryFromLdAlt = jsonLd && typeof jsonLd.category === 'string' ? jsonLd.category : null;

  const attributeValue = (patterns) => specValue(pairs, patterns);
  const modelNumber = attributeValue([/^model\s*no/i]) || (jsonLd && findLdProperty(jsonLd, /model/i));
  const brand = attributeValue([/^brand/i]) || (jsonLd && jsonLd.brand && jsonLd.brand.name) || null;

  const moqMatch = /<span class=["']proImg8-liTi["']>\s*Min\.\s*Order:\s*<\/span>\s*<span class=["']proImg8-liTe["']>([^<]*)<\/span>/i.exec(
    html
  );
  const moq = moqMatch ? stripTags(moqMatch[1]).trim() || null : null;

  const description = parseDescription(html) || (jsonLd && jsonLd.description) || null;
  const images = galleryImages(html, url);
  const descriptionEncrypted = /The file is encrypted/i.test(html);


  const record = {
    source_supplier: SUPPLIER_ID,
    source_supplier_name: SUPPLIER_NAME,
    record_granularity: 'product',
    source_product_id: sourceProductId,
    source_category: categoryFromLd || categoryFromLdAlt || categorySlug,
    source_category_slug: categorySlug,
    source_category_url: categorySlug ? `https://www.kaipublades.com/${categorySlug}/` : null,
    source_product_name: sourceProductName,
    source_product_url: url,
    source_model_number: modelNumber || null,
    source_brand: brand || null,
    source_description: description,
    source_description_encrypted: descriptionEncrypted,
    source_material: specValue(pairs, SPEC_LABEL_MAP.source_material),
    source_dimensions: specValue(pairs, SPEC_LABEL_MAP.source_dimensions),
    source_thickness: specValue(pairs, SPEC_LABEL_MAP.source_thickness),
    source_inner_diameter: specValue(pairs, SPEC_LABEL_MAP.source_inner_diameter),
    source_outer_diameter: specValue(pairs, SPEC_LABEL_MAP.source_outer_diameter),
    source_hardness: specValue(pairs, SPEC_LABEL_MAP.source_hardness),
    source_application: specValue(pairs, SPEC_LABEL_MAP.source_application),
    source_moq: moq,
    source_image_urls: images,
    source_specifications: pairs,
    source_page_title: pageTitle,
    scraped_at: new Date().toISOString(),
    extraction_status: 'ok',
    missing_fields: [],
  };

  const required = [
    'source_product_id',
    'source_product_name',
    'source_product_url',
    'source_category',
    'source_model_number',
    'source_description',
    'source_specifications',
    'source_image_urls',
  ];
  record.missing_fields = required.filter((field) => {
    const value = record[field];
    if (Array.isArray(value)) return value.length === 0;
    return value === null || value === undefined || value === '';
  });
  if (record.missing_fields.includes('source_product_name')) record.extraction_status = 'failed';
  else if (record.missing_fields.length > 0) record.extraction_status = 'partial';
  return record;
}

async function main() {
  const cacheIndex = readJson(CACHE_INDEX, {});
  const sitemapRes = fetchText(SITEMAP, { timeoutSec: 60 });
  if (!sitemapRes.ok) {
    console.error(`kaipu sitemap failed: ${sitemapRes.error}`);
    process.exitCode = 1;
    return;
  }
  const locs = parseSitemapLocs(sitemapRes.body);
  const idFamily = locs.filter((u) => ID_FAMILY_RE.test(u));
  const dpFamily = locs.filter((u) => DP_FAMILY_RE.test(u));

  // id-family URLs under /video/ are "Products Video" pages, not product detail pages.
  const videoPages = idFamily.filter((u) => /\/video\//i.test(u));
  const productUrls = idFamily.filter((u) => !/\/video\//i.test(u));
  const targets = LIMIT ? productUrls.slice(0, LIMIT) : productUrls;
  const products = [];
  const failures = [];
  let fetched = 0;
  let fromCache = 0;

  for (const url of targets) {
    const cachePath = cachePathFor(url);
    let html = null;
    if (!REFRESH && cachePath && existsSync(cachePath)) {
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
      if (cachePath) {
        mkdirSync(dirname(cachePath), { recursive: true });
        writeFileSync(cachePath, html, 'utf8');
        cacheIndex[url] = { fetched_at: new Date().toISOString(), bytes: html.length };
      }
    }

    const record = parseDetail(url, html);
    if (record.extraction_status === 'failed') {
      failures.push({ url, http_status: 200, error: 'parse_failed_missing_name' });
    }
    products.push(record);
  }

  writeJson(CACHE_INDEX, cacheIndex);
  writeJson(RAW_FILE, {
    generated_at: new Date().toISOString(),
    source_supplier: SUPPLIER_ID,
    source_supplier_name: SUPPLIER_NAME,
    source_entry: 'https://www.kaipublades.com/products.html',
    discovery: SITEMAP,
    record_granularity: 'product',
    product_count: products.length,
    products,
  });

  const report = readJson(REPORT_FILE, { suppliers: {} });
  report.suppliers = report.suppliers || {};
  report.suppliers[SUPPLIER_ID] = {
    generated_at: new Date().toISOString(),
    entry: 'https://www.kaipublades.com/products.html',
    discovery: SITEMAP,
    robots_notes: 'Disallow: /*?* — no query-string URLs fetched; sitemap used as discovery entry.',
    sitemap_loc_count: locs.length,
    id_family_url_count: idFamily.length,
    excluded_non_product_url_count: videoPages.length,
    excluded_non_product_urls: videoPages,
    excluded_non_product_reason:
      'These id-family URLs live under the /video/ section (JSON-LD type "Products Video"); they are video pages, not product detail pages.',
    product_url_count: productUrls.length,
    dp_family_url_count: dpFamily.length,
    dp_family_status: 'access_restricted',
    dp_family_note:
      'dp-* URLs answer HTTP 200 with <script>window.location="/access/?action=unlock"</script>; not fetched, not bypassed.',
    attempted_detail_pages: targets.length,
    fetched_now: fetched,
    served_from_cache: fromCache,
    successful_detail_pages: products.filter((p) => p.extraction_status !== 'failed').length,
    failed_detail_pages: failures.length,
    failures,
    raw_record_count: products.length,
  };
  writeJson(REPORT_FILE, report);

  console.log(
    `kaipu: targets=${targets.length} records=${products.length} failures=${failures.length} ` +
      `fetched=${fetched} cache=${fromCache} id_family=${idFamily.length} dp_family=${dpFamily.length}`
  );
}

await main();
