/**
 * Category provenance check.
 *
 * Question answered: is every scraped product actually listed on a supplier
 * category page, or did some of them only exist in sitemap.xml (historical /
 * unlisted products)?
 *
 * Method (no guessing):
 *   - fetch each supplier category page once (cached)
 *   - collect the product detail links it contains
 *   - compare with the product URLs we scraped
 *
 * Output: src/data/supplier-aggregation/reports/category-provenance.json
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchText, sleep } from './lib/http.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const CACHE_DIR = resolve(DATA_DIR, 'raw/.cache/categories');
const OUT = resolve(DATA_DIR, 'reports/category-provenance.json');
const REQUEST_INTERVAL_MS = 1500;
const REFRESH = process.argv.includes('--refresh');

function readJson(rel, fallback) {
  const path = resolve(DATA_DIR, rel);
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, 'utf8'));
}

function cachePathFor(supplierId, slug) {
  return resolve(CACHE_DIR, `${supplierId}-${slug}.html`);
}

async function loadCategoryPage(supplierId, slug, url) {
  const cachePath = cachePathFor(supplierId, slug);
  if (!REFRESH && existsSync(cachePath)) {
    return { html: readFileSync(cachePath, 'utf8'), from_cache: true, error: null };
  }
  try {
    const { ok, body } = await fetchText(url);
    if (!ok || !body || body.length < 500) {
      return { html: '', from_cache: false, error: `non-ok response (${ok})` };
    }
    mkdirSync(CACHE_DIR, { recursive: true });
    writeFileSync(cachePath, body, 'utf8');
    await sleep(REQUEST_INTERVAL_MS);
    return { html: body, from_cache: false, error: null };
  } catch (err) {
    return { html: '', from_cache: false, error: String(err && err.message ? err.message : err) };
  }
}

function extractDetailLinks(html) {
  const out = new Set();
  const re = /href="([^"]+\/\d+\.html)"/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const href = m[1];
    if (href.startsWith('http')) out.add(href);
    else if (href.startsWith('/')) out.add(`https://www.kaipublades.com${href}`);
  }
  return [...out];
}

/** Kaipu paginates with path URLs (`/{category}/p2/`), not query strings. */
function extractNextPageUrl(html) {
  const m = /<li class="next">\s*<a[^>]*href="([^"]+)"/i.exec(html);
  if (!m) return null;
  const href = m[1];
  if (href.startsWith('http')) return href;
  if (href.startsWith('/')) return `https://www.kaipublades.com${href}`;
  return null;
}

const MAX_CATEGORY_PAGES = 20;

/** Walk a category listing and all of its pagination pages. */
async function collectCategoryLinks(supplierId, slug, entryUrl) {
  const links = new Set();
  const pages = [];
  const errors = [];
  let url = entryUrl;
  let pageIndex = 1;

  while (url && pageIndex <= MAX_CATEGORY_PAGES) {
    const cacheSlug = pageIndex === 1 ? slug : `${slug}-p${pageIndex}`;
    const { html, from_cache, error } = await loadCategoryPage(supplierId, cacheSlug, url);
    if (error) {
      errors.push({ url, error });
      pages.push({ url, page_index: pageIndex, error, detail_link_count: 0 });
      break;
    }
    const pageLinks = extractDetailLinks(html);
    for (const link of pageLinks) links.add(link);
    pages.push({ url, page_index: pageIndex, fetched_from_cache: from_cache, detail_link_count: pageLinks.length });
    url = extractNextPageUrl(html);
    pageIndex += 1;
  }

  return { links: [...links], pages, errors };
}

const kaipu = readJson('raw/kaipu-products.json', {}).products || [];
const henglida = readJson('raw/henglida-products.json', {}).products || [];

const kaipuCategories = new Map();
for (const record of kaipu) {
  if (!record.source_category_url) continue;
  kaipuCategories.set(record.source_category_slug, {
    slug: record.source_category_slug,
    name: record.source_category,
    url: record.source_category_url,
  });
}

const categoryPages = [];
const listedUrls = new Set();
const failures = [];

for (const category of kaipuCategories.values()) {
  const { links, pages, errors } = await collectCategoryLinks('kaipu', category.slug, category.url);
  for (const link of links) listedUrls.add(link);
  categoryPages.push({
    supplier_id: 'kaipu',
    category_slug: category.slug,
    category_name: category.name,
    category_url: category.url,
    pagination_pages_fetched: pages.length,
    pages,
    detail_link_count: links.length,
  });
  for (const e of errors) failures.push({ supplier_id: 'kaipu', url: e.url, error: e.error });
}

const kaipuResults = kaipu.map((record) => {
  const listed = listedUrls.has(record.source_product_url);
  return {
    source_record_id: `${record.source_supplier}:${record.source_product_id}`,
    source_product_url: record.source_product_url,
    source_category: record.source_category,
    listed_on_category_page: listed,
    provenance: listed ? 'listed_on_category_page' : 'sitemap_only_possible_historical',
  };
});

const henglidaResults = henglida.map((record) => ({
  source_record_id: `${record.source_supplier}:${record.source_product_id}`,
  source_product_url: record.source_product_url,
  source_category: record.source_category,
  listed_on_category_page: null,
  provenance: 'category_page_itself_is_the_record',
  note: 'Henglida publishes no product detail pages; the scraped record is the category page.',
}));

const summary = {
  kaipu_product_count: kaipuResults.length,
  kaipu_listed_on_category_page: kaipuResults.filter((r) => r.listed_on_category_page).length,
  kaipu_sitemap_only: kaipuResults.filter((r) => !r.listed_on_category_page).length,
  kaipu_category_pages_checked: categoryPages.length,
  kaipu_category_pages_failed: failures.length,
  henglida_record_count: henglidaResults.length,
  note: 'sitemap_only_possible_historical means the URL exists in sitemap.xml but was not found on any category page. It is a provenance flag, not a judgement about the product.',
};

writeFileSync(
  OUT,
  `${JSON.stringify(
    {
      generated_at: new Date().toISOString(),
      summary,
      category_pages: categoryPages,
      kaipu_products: kaipuResults,
      henglida_records: henglidaResults,
      failures,
    },
    null,
    2,
  )}\n`,
  'utf8',
);

console.log(
  `category-provenance: kaipu=${summary.kaipu_product_count} listed=${summary.kaipu_listed_on_category_page} ` +
    `sitemap_only=${summary.kaipu_sitemap_only} pages=${summary.kaipu_category_pages_checked} failures=${failures.length} ` +
    `henglida=${summary.henglida_record_count}`,
);
