/**
 * Phase 2 — structure probe (read-only, no product data is persisted).
 *
 * Fetches a small, fixed set of public pages from both suppliers and records
 * structural signals (HTTP status, discovery path, field anchors, image/link
 * shapes) so the phase-3/4 parsers can be written against observed markup
 * instead of guesses.
 *
 * Output: src/data/supplier-aggregation/reports/structure-probe.json
 * Run:    node scripts/supplier-aggregation/probe-structure.mjs
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchText, parseSitemapLocs, sleep } from './lib/http.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_FILE = resolve(HERE, '../../src/data/supplier-aggregation/reports/structure-probe.json');

const REQUEST_INTERVAL_MS = 1500;

const KAIPU = {
  supplier: 'kaipu',
  sitemap: 'https://www.kaipublades.com/sitemap.xml',
  categoryPages: ['https://www.kaipublades.com/garden-wood-processing-blades/'],
  detailPages: [
    'https://www.kaipublades.com/garden-wood-processing-blades/68603314.html',
    'https://www.kaipublades.com/dp-advanced-rubber-processing-blades-for-regenerated-resources-k7976966.html',
    'https://www.kaipublades.com/dp-tire-blade-for-rubber-cutting-k7976991.html',
  ],
};

const HENGLIDA = {
  supplier: 'henglida',
  sitemap: 'https://industrial-knife.com/website.xml',
  categoryPages: [
    'https://industrial-knife.com/products.html',
    'https://industrial-knife.com/1-1-circular-blades-and-knives.html',
    'https://industrial-knife.com/2-3-food-processing-blades.html',
  ],
  detailPages: [],
  extraProbes: ['https://industrial-knife.com/rss.xml'],
};

const FIELD_ANCHORS = [
  'Model No',
  'Model',
  'Min. Order',
  'Brand',
  'Material',
  'Size',
  'Dimension',
  'Specification',
  'Hardness',
  'Thickness',
  'Diameter',
  'MOQ',
  'Application',
  'Packaging',
];

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstMatch(html, re) {
  const m = re.exec(html);
  return m ? m[1].trim() : null;
}

function allMatches(html, re, limit) {
  const out = [];
  let m;
  while ((m = re.exec(html)) !== null && out.length < limit) out.push(m[1].trim());
  return out;
}

/** Structural signals only — no product values are stored. */
function summarize(url, res) {
  if (!res.ok) {
    return { url, http_status: res.status, ok: false, error: res.error };
  }
  const html = res.body;
  const text = stripTags(html);
  const hrefs = allMatches(html, /<a[^>]+href=["']([^"']+)["']/gi, 800);
  const uniqueHrefs = [...new Set(hrefs)];
  const anchors = {};
  for (const anchor of FIELD_ANCHORS) {
    if (text.toLowerCase().includes(anchor.toLowerCase())) anchors[anchor] = true;
  }
  return {
    url,
    http_status: res.status,
    ok: true,
    error: null,
    bytes: html.length,
    page_title: firstMatch(html, /<title[^>]*>([\s\S]*?)<\/title>/i),
    h1_count: (html.match(/<h1[\s>]/gi) || []).length,
    h1_samples: allMatches(html, /<h1[^>]*>([\s\S]*?)<\/h1>/gi, 3).map((t) => stripTags(t).slice(0, 200)),
    table_count: (html.match(/<table[\s>]/gi) || []).length,
    img_count: (html.match(/<img[\s>]/gi) || []).length,
    img_src_samples: allMatches(html, /<img[^>]+src=["']([^"']+)["']/gi, 8),
    anchor_count: (html.match(/<a\s[^>]*href=/gi) || []).length,
    link_total_unique: uniqueHrefs.length,
    link_html_samples: uniqueHrefs.filter((h) => /\.html?$/i.test(h)).slice(0, 40),
    link_all_samples: uniqueHrefs.slice(0, 80),
    raw_head: html.length < 2000 ? html : null,
    field_anchors_present: anchors,
    has_json_ld: /application\/ld\+json/i.test(html),
    text_sample: text.slice(0, 1200),
  };
}

async function probeSupplier(config) {
  const result = {
    supplier: config.supplier,
    sitemap: null,
    category_pages: [],
    detail_pages: [],
    extra_probes: [],
    notes: [],
  };

  const sitemapRes = fetchText(config.sitemap, { timeoutSec: 60 });
  await sleep(REQUEST_INTERVAL_MS);
  if (!sitemapRes.ok) {
    result.sitemap = { url: config.sitemap, ok: false, http_status: sitemapRes.status, error: sitemapRes.error };
    result.notes.push('sitemap_fetch_failed');
    return result;
  }

  const locs = parseSitemapLocs(sitemapRes.body);
  const idFamily = locs.filter((u) => /\/[a-z0-9-]+\/\d+\.html$/i.test(u));
  const dpFamily = locs.filter((u) => /\/dp-[a-z0-9-]+-k\d+\.html$/i.test(u));
  result.sitemap = {
    url: config.sitemap,
    ok: true,
    http_status: sitemapRes.status,
    loc_count: locs.length,
    id_family_count: idFamily.length,
    dp_family_count: dpFamily.length,
    other_loc_count: locs.length - idFamily.length - dpFamily.length,
    loc_sample_first_40: locs.slice(0, 40),
    id_family_sample: idFamily.slice(0, 5),
    dp_family_sample: dpFamily.slice(0, 5),
  };

  for (const url of config.extraProbes ?? []) {
    const res = fetchText(url);
    await sleep(REQUEST_INTERVAL_MS);
    const rssLinks = res.ok ? allMatches(res.body, /<link>\s*(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?\s*<\/link>/gi, 60) : [];
    result.extra_probes.push({
      url,
      ok: res.ok,
      http_status: res.status,
      error: res.error,
      bytes: res.ok ? res.body.length : 0,
      loc_count: res.ok ? parseSitemapLocs(res.body).length : 0,
      rss_link_count: rssLinks.length,
      rss_link_sample: rssLinks.slice(0, 40),
    });
  }

  for (const url of [...config.categoryPages, ...config.detailPages]) {
    const res = fetchText(url);
    await sleep(REQUEST_INTERVAL_MS);
    const summary = summarize(url, res);
    if (config.categoryPages.includes(url)) result.category_pages.push(summary);
    else result.detail_pages.push(summary);
  }

  return result;
}

async function main() {
  const report = {
    generated_at: new Date().toISOString(),
    phase: 'phase-2-structure-probe',
    request_interval_ms: REQUEST_INTERVAL_MS,
    product_data_persisted: false,
    suppliers: [],
  };

  for (const config of [KAIPU, HENGLIDA]) {
    report.suppliers.push(await probeSupplier(config));
  }

  mkdirSync(dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  console.log(`structure probe written: ${OUT_FILE}`);
  for (const s of report.suppliers) {
    console.log(
      `${s.supplier}: sitemap_ok=${s.sitemap?.ok} loc_count=${s.sitemap?.loc_count ?? 'n/a'} ` +
        `id_family=${s.sitemap?.id_family_count ?? 'n/a'} dp_family=${s.sitemap?.dp_family_count ?? 'n/a'} ` +
        `category_probes=${s.category_pages.length} detail_probes=${s.detail_pages.length}`
    );
  }
}

await main();
